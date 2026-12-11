#!/usr/bin/env python3
"""Build the CRM's research snapshot from the research files (read-only).

Reads  states/<ST>/<area>/prospects.json   (and Brooklyn's .xlsx, which has no JSON)
Writes dashboard/data/research.json         the snapshot (Sites, Accounts, Chains, research Contacts, data-quality issues)
       dashboard/data/research.js           the same, as `window.SA_RESEARCH = ...` so index.html opens from disk
       dashboard/data/id_map.json           permanent IDs: once a facility has an ID it keeps it, forever

It never writes to states/ or coordination/. Rep data (stage, owner, notes, activity) is not in here at all:
it lives in the app, so re-running this can't overwrite it.

Usage:  python3 dashboard/tools/import_research.py
"""
import datetime
import glob
import hashlib
import json
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DATA = os.path.join(ROOT, "dashboard", "data")
IDMAP = os.path.join(DATA, "id_map.json")

try:
    import zipcodes  # bundled ZIP centroids (pip install zipcodes); used only for approximate map pins
except ImportError:
    zipcodes = None

# ---------------------------------------------------------------- helpers

def norm(s):
    return re.sub(r"[^a-z0-9]", "", (s or "").lower())

def phones(s):
    return re.findall(r"\(?(\d{3})\)?[\s.-]*(\d{3})[\s.-]*(\d{4})", s or "")

def first_phone(s):
    p = phones(s)
    return "".join(p[0]) if p else ""

def first_address(addr):
    return re.split(r";\s*|\s+\(|\s+–\s+also|; also", addr or "")[0].strip()

def parse_zip(addr, state):
    m = re.search(r"\b" + state + r"\s+(\d{5})\b", addr or "") or re.search(r"\b(\d{5})(?:-\d{4})?\b", addr or "")
    return m.group(1) if m else ""

def parse_city(addr, state):
    m = re.search(r",\s*([^,]+?),\s*" + state + r"\b", first_address(addr))
    return m.group(1).strip() if m else ""

def street_norm(addr):
    a = first_address(addr).split(",")[0].lower()
    a = re.sub(r"\b(suite|ste|unit|fl|floor|#)\b.*", "", a)
    for k, v in {"street": "st", "avenue": "ave", "road": "rd", "boulevard": "blvd", "drive": "dr", "parkway": "pkwy",
                 "highway": "hwy", "turnpike": "tpke", "place": "pl", "lane": "ln", "court": "ct"}.items():
        a = re.sub(r"\b" + k + r"\b", v, a)
    return norm(a)

def clean_website(w):
    w = (w or "").strip()
    low = w.lower()
    if not w or low.startswith("none found") or low.startswith("not confirmed") or low.startswith("not public"):
        return "", w
    return w, ""

# ---------------------------------------------------------------- flags

FLAG_PATTERNS = [
    ("status_uncertain", re.compile(r"status uncertain", re.I)),
    ("verify", re.compile(r"\bverify\b|\bverified\?|unconfirmed|not confirmed|\buncertain\b|\bprobable\b|\bpossibl[ey]\b", re.I)),
]
FLAG_FIELDS = ["facility", "type", "address", "phone", "website", "contact", "email", "notes", "chain", "specialties"]

def find_flags(f):
    out = []
    for field in FLAG_FIELDS:
        text = str(f.get(field, "") or "")
        for kind, rx in FLAG_PATTERNS:
            m = rx.search(text)
            if m:
                s = max(0, m.start() - 70)
                out.append({"kind": kind, "field": field,
                            "text": ("…" if s else "") + text[s:m.end() + 70].strip() + ("…" if m.end() + 70 < len(text) else "")})
                break  # one flag per field is enough
    return out

# ---------------------------------------------------------------- size signal (no $ ever)

def size_signal(f):
    text = " ".join(str(f.get(k, "")) for k in ("type", "specialties", "notes"))
    tags = []
    m = re.search(r"(\d+)\s*(?:operating rooms|ORs?)\b", text)
    if m: tags.append(m.group(1) + " OR" + ("s" if m.group(1) != "1" else ""))
    m = re.search(r"(\d+)\s*procedure rooms?", text, re.I)
    if m: tags.append(m.group(1) + " procedure rm")
    m = re.search(r"(\d+)\+?\s*(?:sites|offices|locations)\b", text, re.I)
    if m: tags.append(m.group(1) + " sites")
    if re.search(r"medicare[- ]certified", text, re.I): tags.append("Medicare-certified")
    for acc in ("AAAHC", "QuadA", "Joint Commission", "IAC"):
        if acc.lower() in text.lower(): tags.append(acc); break
    if re.search(r"cath lab|office-based lab|\bOBL\b", text, re.I): tags.append("Office lab")
    return tags

# ---------------------------------------------------------------- facility type → simple category

def category(f):
    t = (f.get("type", "") + " " + f.get("specialties", "")).lower()
    if re.search(r"\basc\b|\bascs\b|surgery cent|surgical cent|endoscopy cent|ambulatory surg", t):
        if re.search(r"vascular|endovascular|cardio|vein|access", f.get("type", "").lower()):
            return "Vascular ASC"
        if "ophth" in t or "eye" in t: return "Eye ASC"
        if re.search(r"\bgi\b|endoscopy|gastro", t): return "GI ASC"
        if "ortho" in t or "spine" in t: return "Ortho/Spine ASC"
        return "Multi-specialty ASC"
    if re.search(r"dialysis|access", t): return "Dialysis access"
    if "vein" in t and "chain" in t: return "Vein chain"
    if re.search(r"vascular|vein|endovascular|\bir\b|interventional|obl|cath|fibroid|limb", t): return "Vascular / IR / OBL"
    return "Other"

# ---------------------------------------------------------------- chains: many spellings → one parent

CHAIN_RULES = [  # (canonical parent, regex). First rule matching earliest in the string is the primary parent.
    ("USA Clinics Group", r"USA Clinics|USA Vein|USA Vascular"),
    ("Azura Vascular Care", r"Azura|American Access Care"),
    ("Center for Vein Restoration (CVR)", r"Center for Vein Restoration|\bCVR\b"),
    ("Metro Vein Centers", r"Metro Vein"),
    ("VIP Medical Group", r"VIP Medical|Vein Treatment Clinic"),
    ("United Vein & Vascular Centers", r"United Vein"),
    ("Radiology Partners", r"Radiology Partners"),
    ("RMS Lifeline / Lifeline Vascular Access", r"Lifeline"),
    ("VillageMD", r"VillageMD"),
    ("Physicians Vein Clinics", r"Physicians Vein Clinics"),
    ("Upperline Healthcare", r"Upperline"),
    ("Water's Edge Dermatology", r"Water's Edge"),
    ("Panoramic Health / Florida Kidney Physicians", r"Panoramic|Florida Kidney"),
    ("Vascular Access Centers", r"Vascular Access Centers"),
    ("SCA Health (Optum)", r"\bSCA\b|Surgical Care Affiliates|PE GI Solutions|Physicians Endoscopy|US Digestive"),
    ("Optum", r"\bOptum\b(?! /)"),
    ("USPI (Tenet)", r"\bUSPI\b|United Surgical Partners|National Surgery Center Holdings|\bNSCH\b|United Digestive"),
    ("Surgery Partners", r"Surgery Partners|NovaMed|Symbion"),
    ("AmSurg", r"AmSurg"),
    ("HCA Healthcare", r"\bHCA\b"),
    ("Covenant Surgical Partners", r"Covenant (?:Surgical|Physician) Partners"),
    ("Regent Surgical Health", r"Regent Surgical"),
    ("Physician Partners of America", r"Physician Partners of America"),
    ("Prospira PainCare", r"Prospira"),
    ("Constitution Surgery Alliance (CSA)", r"Constitution Surgery Alliance|\bCSA\b"),
    ("Hartford HealthCare", r"Hartford HealthCare"),
    ("Yale New Haven Health", r"Yale New Haven|Greenwich Hospital"),
    ("Trinity Health", r"Trinity Health|St\. Joseph's Health|St\. Peter's"),
    ("Northwell Health", r"Northwell"),
    ("Mount Sinai Health System", r"Mount Sinai"),
    ("Montefiore Health System", r"Montefiore"),
    ("NYU Langone Health", r"NYU Langone"),
    ("Albany Med Health System", r"Albany Med"),
    ("Catholic Health (Buffalo)", r"Catholic Health \(Buffalo\)"),
    ("Kaleida Health", r"Kaleida"),
    ("Rochester Regional Health", r"Rochester Regional"),
    ("UPMC", r"\bUPMC\b"),
    ("Allegheny Health Network", r"Allegheny Health"),
    ("Jefferson Health", r"Jefferson Health|Lehigh Valley Health Network"),
    ("Penn Medicine", r"Penn Medicine"),
    ("Penn State Health", r"Penn State Health"),
    ("Virtua Health", r"Virtua"),
    ("AtlantiCare", r"AtlantiCare"),
    ("Middlesex Health", r"Middlesex Health"),
    ("GI Alliance (Cardinal Health)", r"GI Alliance"),
    ("Gastro Health", r"Gastro Health"),
    ("Cardiovascular Associates of America (CVAUSA)", r"Cardiovascular Associates of America|CVAUSA|CVA USA"),
    ("Cardiovascular Logistics", r"Cardiovascular Logistics"),
    ("Heart Beat Health / CCA OpCo", r"Heart Beat Health|CCA OpCo"),
    ("ReFocus Eye Health", r"ReFocus"),
    ("Vision Innovation Partners", r"Vision Innovation"),
    ("Spectrum Vision Partners / OCLI", r"Spectrum Vision|OCLI"),
    ("Eye Health America", r"Eye Health America"),
    ("EyeSouth Partners", r"EyeSouth|Eye South"),
    ("US Eye", r"US Eye"),
    ("SightMD", r"SightMD"),
    ("SurgCenter Development", r"SurgCenter"),
    ("Frontier Healthcare", r"Frontier Healthcare"),
    ("Axis Health Care Partners", r"Axis Health Care"),
    ("Blue Cloud Pediatric Surgery Centers", r"Blue Cloud"),
    ("The Vascular Care Group / Mangrove", r"Vascular Care Group|Mangrove"),
    ("North American Spine & Pain (NASPAC)", r"NASPAC|North American Spine"),
    ("U.S. Urology Partners", r"U\.S\. Urology"),
    ("Compass Surgical Partners", r"Compass Surgical"),
    ("RadNet", r"RadNet"),
]
_CHAIN_RX = [(c, re.compile(p, re.I)) for c, p in CHAIN_RULES]
_UNSURE = re.compile(r"verify|possibl|likely|probable|inferred|unconfirmed|\?", re.I)

def map_chain(raw):
    """Returns (primary parent, other parents, unsure?, mapped-by-rule?)."""
    raw = (raw or "").strip()
    if not raw:
        return "", [], False, True
    hits = sorted(((m.start(), c) for c, rx in _CHAIN_RX for m in [rx.search(raw)] if m), key=lambda x: x[0])
    seen = []
    for _, c in hits:
        if c not in seen:
            seen.append(c)
    unsure = bool(_UNSURE.search(raw))
    if seen:
        return seen[0], seen[1:], unsure, True
    name = re.split(r"\s+\(|\s+–\s+|;|\s+/\s+", raw)[0].strip()
    name = re.sub(r"^(possibly|possible|likely)\s+(tie to|jv with|common management with)?\s*", "", name, flags=re.I).strip()
    return name or raw, [], unsure, False

# ---------------------------------------------------------------- contacts: split the free-text field

NON_PERSON = re.compile(r"^(corporate|health[- ]system|not public|unknown|administrator not public|none|see |ownership)", re.I)

def split_top(s, sep=";"):
    parts, depth, cur = [], 0, ""
    for ch in s:
        if ch == "(": depth += 1
        elif ch == ")": depth = max(0, depth - 1)
        if ch == sep and depth == 0:
            parts.append(cur); cur = ""
        else:
            cur += ch
    parts.append(cur)
    return [p.strip() for p in parts if p.strip()]

def parse_contacts(text):
    out = []
    for part in split_top(text or ""):
        part = re.sub(r"^Administrators?:\s*", "", part)
        if NON_PERSON.match(part):
            # e.g. "Corporate supply chain (SCA Health). Administrators: A; B" – keep only named people after a period
            tail = part.split(". ", 1)[1] if ". " in part else ""
            if not tail: continue
            part = re.sub(r"^(Administrators?|NPI authorized official|Other surgeons?):\s*", "", tail)
        m = re.match(r"^(.+?)\s+[–-]\s+(.+)$", part)
        name, role = (m.group(1), m.group(2)) if m else (part, "")
        name = name.strip().rstrip(",")
        if re.search(r"supply chain|not public|procurement|corporate", name, re.I):
            continue
        if not re.match(r"^(Dr\.?\s|Drs\.?\s)?[A-Z][\w.'’-]+(\s+[A-Z][\w.'’-]*\.?)+", name) or len(name) > 70:
            continue
        note = ""
        pm = re.search(r"\(([^)]*)\)\s*$", role)
        if pm:
            note = pm.group(1); role = role[:pm.start()].strip()
        out.append({"name": name, "role": role.strip().rstrip(","), "source_note": note})
    return out[:6]

def contact_role_kind(role):
    r = role.lower()
    if re.search(r"owner|founder|president|ceo|managing partner|shareholder", r): return "Owner / physician"
    if re.search(r"administrator|director of operations|practice manager|office manager|coo", r): return "Administrator"
    if re.search(r"materials|supply|purchasing|procurement", r): return "Materials manager"
    if re.search(r"medical director|lab director", r): return "Medical director"
    if re.search(r"cfo|finance", r): return "Finance"
    if r.startswith("dr") or "surgeon" in r or "radiolog" in r or "cardiolog" in r: return "Physician"
    return "Other"

# ---------------------------------------------------------------- read research files

def read_json_areas():
    rows = []
    for path in sorted(glob.glob(os.path.join(ROOT, "states", "*", "*", "prospects.json"))):
        d = json.load(open(path))
        folder = os.path.basename(os.path.dirname(path))
        st = d.get("state") or path.split(os.sep)[-3]
        for i, f in enumerate(d.get("facilities", [])):
            f = dict(f)
            f["_state"], f["_area"], f["_area_slug"] = st, d.get("area", folder), folder
            f["_source_file"] = os.path.relpath(path, ROOT)
            f["_searched_on"] = d.get("searched_on", "")
            rows.append(f)
    return rows

def read_brooklyn():
    path = os.path.join(ROOT, "states", "NY", "brooklyn", "brooklyn_gpo_prospects.xlsx")
    if not os.path.exists(path):
        return []
    import openpyxl
    ws = openpyxl.load_workbook(path, read_only=True).worksheets[0]
    it = ws.iter_rows(values_only=True)
    head = [str(h or "") for h in next(it)]
    col = {h: i for i, h in enumerate(head)}
    rows = []
    for r in it:
        if not r or not r[col["Facility"]]:
            continue
        g = lambda h: str(r[col[h]] or "").strip() if h in col else ""
        notes = g("Notes / hooks")
        rows.append({
            "tier": g("Priority")[:1], "facility": g("Facility"), "type": g("Type"),
            "specialties": g("Specialties / Procedures"), "address": g("Address"), "phone": g("Phone"),
            "website": g("Website"), "contact": g("Key contact(s)"), "email": g("Email"), "notes": notes,
            "chain": "", "status": g("Status") or "Not contacted",
            "sources": [s.strip() for s in re.split(r";\s*", g("Sources")) if s.strip()],
            "_state": "NY", "_area": "Brooklyn", "_area_slug": "brooklyn",
            "_source_file": os.path.relpath(path, ROOT), "_searched_on": "",
        })
    # Brooklyn's sheet has no chain column: recover tier-C chains from the text
    for f in rows:
        if f["tier"] == "C":
            p, _, _, ok = map_chain(f["facility"] + " " + f["notes"] + " " + f["type"])
            if ok and p: f["chain"] = p
    return rows

# ---------------------------------------------------------------- permanent IDs

def load_idmap():
    if os.path.exists(IDMAP):
        return json.load(open(IDMAP))
    return {"_note": "Permanent IDs. Never edit or renumber: the catalog and invoice sections link to account IDs.",
            "next_site": 1, "next_account": 1, "next_chain": 1, "sites": [], "chains": {}}

def match_site(idm, st, name_n, zip5, phone10, street_n):
    cands = [s for s in idm["sites"] if s["state"] == st]
    for test in (lambda s: s["name_n"] == name_n and s["zip"] == zip5,
                 lambda s: phone10 and s["phone10"] == phone10 and s["zip"] == zip5,
                 lambda s: street_n and s["street_n"] == street_n and s["zip"] == zip5 and s["name_n"][:8] == name_n[:8]):
        hits = [s for s in cands if test(s)]
        if len(hits) == 1:
            return hits[0]
    return None

# ---------------------------------------------------------------- main

def main():
    rows = read_json_areas() + read_brooklyn()
    idm = load_idmap()
    now = datetime.date.today().isoformat()
    claimed = set()

    sites, accounts, contacts, issues = [], [], [], []
    chain_members = {}

    for f in rows:
        st = f["_state"]
        addr1 = first_address(f.get("address", ""))
        zip5 = parse_zip(addr1, st) or parse_zip(f.get("address", ""), st)
        name_n, phone10, street_n = norm(f["facility"]), first_phone(f.get("phone", "")), street_norm(f.get("address", ""))
        hit = match_site(idm, st, name_n, zip5, phone10, street_n)
        if hit and hit["site_id"] in claimed:
            hit = None  # two research rows matched one ID: the second gets its own (and is flagged as a duplicate below)
        if hit:
            hit.update(name_n=name_n, zip=zip5, phone10=phone10, street_n=street_n, facility=f["facility"], area=f["_area_slug"], last_seen=now)
        else:
            hit = {"site_id": "SI-%05d" % idm["next_site"], "account_id": "SA-%05d" % idm["next_account"],
                   "state": st, "name_n": name_n, "zip": zip5, "phone10": phone10, "street_n": street_n,
                   "facility": f["facility"], "area": f["_area_slug"], "first_seen": now, "last_seen": now}
            idm["next_site"] += 1; idm["next_account"] += 1
            idm["sites"].append(hit)
        claimed.add(hit["site_id"])

        parent, others, unsure, mapped = map_chain(f.get("chain", ""))
        chain_id = ""
        if parent:
            ch = idm["chains"].get(parent)
            if not ch:
                ch = idm["chains"][parent] = {"chain_id": "CH-%04d" % idm["next_chain"], "account_id": "SA-%05d" % idm["next_account"]}
                idm["next_chain"] += 1; idm["next_account"] += 1
            chain_id = ch["chain_id"]
            chain_members.setdefault(parent, []).append((hit["site_id"], f["tier"], unsure))

        website, website_note = clean_website(f.get("website", ""))
        lat = lng = None
        if zipcodes and zip5:
            try:
                z = zipcodes.matching(zip5)
                if z: lat, lng = float(z[0]["lat"]), float(z[0]["long"])
            except Exception:
                pass
        flags = find_flags(f)
        site = {
            "id": hit["site_id"], "account_id": hit["account_id"], "chain_id": chain_id,
            "facility": f["facility"], "tier": f["tier"], "type": f.get("type", ""), "category": category(f),
            "specialties": f.get("specialties", ""), "address": f.get("address", ""), "address_primary": addr1,
            "city": parse_city(f.get("address", ""), st), "zip": zip5, "state": st,
            "area": f["_area"], "area_slug": f["_area_slug"],
            "phone": f.get("phone", ""), "phone_primary": phone10, "website": website, "website_note": website_note,
            "email": f.get("email", ""), "contact_text": f.get("contact", ""), "notes": f.get("notes", ""),
            "chain_raw": f.get("chain", ""), "chain_parent": parent, "chain_others": others, "chain_unsure": unsure,
            "research_status": f.get("status", ""), "sources": f.get("sources", []), "flags": flags,
            "size_signal": size_signal(f), "lat": lat, "lng": lng, "geo_precision": "zip" if lat else "",
            "source_file": f["_source_file"], "searched_on": f["_searched_on"],
            "first_seen": hit["first_seen"], "last_seen": now,
        }
        sites.append(site)

        # An account per site to start with (reps merge later). Tier C sites of a chain still get an account,
        # but the pitch (opportunity) goes to the chain's corporate account.
        accounts.append({
            "id": hit["account_id"], "kind": "facility", "name": f["facility"], "tier": f["tier"],
            "category": site["category"], "state": st, "area": f["_area"], "area_slug": f["_area_slug"],
            "chain_id": chain_id, "site_ids": [hit["site_id"]],
            "pitch_via_chain": bool(chain_id and f["tier"] == "C"),
            "suggested_priority": {"A": "P1", "B": "P2"}.get(f["tier"], "P3"),
        })

        for i, c in enumerate(parse_contacts(f.get("contact", ""))):
            cid = "RC-" + hashlib.sha1((hit["site_id"] + norm(c["name"])).encode()).hexdigest()[:8]
            contacts.append({"id": cid, "account_id": hit["account_id"], "site_id": hit["site_id"],
                             "name": c["name"], "role": c["role"], "role_kind": contact_role_kind(c["role"]),
                             "phone": "", "email": "", "source": "research", "verified": False,
                             "source_note": c["source_note"], "sources": f.get("sources", [])[:3]})

        if not mapped and f.get("chain"):
            issues.append({"kind": "chain_unmapped", "site_id": hit["site_id"], "detail": f["chain"]})
        if f["chain"] and unsure:
            issues.append({"kind": "chain_unsure", "site_id": hit["site_id"], "detail": f["chain"]})
        if not website:
            issues.append({"kind": "website_missing", "site_id": hit["site_id"], "detail": website_note or "blank"})
        for fl in flags:
            issues.append({"kind": fl["kind"], "site_id": hit["site_id"], "detail": fl["field"] + ": " + fl["text"]})

    # Chains + one corporate account each (the corporate pitch)
    chains = []
    for parent, members in sorted(chain_members.items()):
        ch = idm["chains"][parent]
        tiers = sorted(set(t for _, t, _ in members))
        ids = [s for s, _, _ in members]
        chains.append({"id": ch["chain_id"], "name": parent, "account_id": ch["account_id"],
                       "aliases": sorted(set(s["chain_raw"] for s in sites if s["chain_parent"] == parent)),
                       "site_ids": ids, "tiers": tiers,
                       "states": sorted(set(s["state"] for s in sites if s["chain_parent"] == parent)),
                       "areas": sorted(set(s["area"] for s in sites if s["chain_parent"] == parent))})
        accounts.append({"id": ch["account_id"], "kind": "corporate", "name": parent + " (corporate)",
                         "tier": "C" if "C" in tiers else min(tiers), "category": "Corporate / chain",
                         "state": "", "area": "", "area_slug": "", "chain_id": ch["chain_id"], "site_ids": ids,
                         "pitch_via_chain": False, "has_c_sites": "C" in tiers,
                         "suggested_priority": "P2" if len(ids) >= 5 else "P3"})
        # chain conflict: the same parent listed as owner (C) in some places and as partner (A/B) in others
        if "C" in tiers and len(tiers) > 1:
            for s, t, _ in members:
                if t != "C":
                    issues.append({"kind": "chain_conflict", "site_id": s,
                                   "detail": "%s is tier C elsewhere, tier %s here: owner or partner?" % (parent, t)})

    # Possible duplicates: same main phone or same street address in two rows
    def dup_check(key, label):
        groups = {}
        for s in sites:
            k = key(s)
            if k: groups.setdefault(k, []).append(s["id"])
        for k, ids in groups.items():
            if len(ids) > 1:
                for i in ids:
                    issues.append({"kind": "possible_duplicate", "site_id": i,
                                   "detail": "Same %s as %s" % (label, ", ".join(x for x in ids if x != i)), "group": ids})
    dup_check(lambda s: s["phone_primary"], "main phone")
    dup_check(lambda s: (street_norm(s["address"]) + s["zip"]) if street_norm(s["address"]) else "", "street address")

    for i, iss in enumerate(issues):
        iss["id"] = "DQ-" + hashlib.sha1((iss["kind"] + iss["site_id"] + iss["detail"]).encode()).hexdigest()[:10]

    removed = [s for s in idm["sites"] if s["site_id"] not in claimed]

    snap = {
        "generated_on": now, "generated_at": datetime.datetime.now().isoformat(timespec="seconds"),
        "counts": {"sites": len(sites), "accounts": len(accounts), "chains": len(chains),
                   "research_contacts": len(contacts), "issues": len(issues),
                   "areas": len(set((s["state"], s["area_slug"]) for s in sites))},
        "areas": sorted({(s["state"], s["area"], s["area_slug"]) for s in sites}),
        "sites": sites, "accounts": accounts, "chains": chains, "contacts": contacts, "issues": issues,
        "not_in_research_anymore": [{"site_id": s["site_id"], "facility": s["facility"], "area": s["area"]} for s in removed],
    }
    os.makedirs(DATA, exist_ok=True)
    with open(os.path.join(DATA, "research.json"), "w") as fh:
        json.dump(snap, fh, ensure_ascii=False, indent=1)
    with open(os.path.join(DATA, "research.js"), "w") as fh:
        fh.write("/* generated by dashboard/tools/import_research.py — do not edit */\nwindow.SA_RESEARCH = ")
        json.dump(snap, fh, ensure_ascii=False, separators=(",", ":"))
        fh.write(";\n")
    # Review list for the main chat (duplicates and chain problems), rebuilt on every import
    import csv
    rev = os.path.join(DATA, "review"); os.makedirs(rev, exist_ok=True)
    keep = ("possible_duplicate", "chain_conflict", "chain_unmapped", "chain_unsure", "status_uncertain")
    with open(os.path.join(rev, "duplicates_and_chain_issues.csv"), "w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["issue", "site_id", "facility", "tier", "state", "area", "chain_as_researched", "mapped_parent", "detail", "source_file"])
        by = {s["id"]: s for s in sites}
        for iss in sorted((i for i in issues if i["kind"] in keep), key=lambda i: (keep.index(i["kind"]), i["site_id"])):
            s = by[iss["site_id"]]
            w.writerow([iss["kind"], s["id"], s["facility"], s["tier"], s["state"], s["area"], s["chain_raw"], s["chain_parent"], iss["detail"], s["source_file"]])
    with open(IDMAP, "w") as fh:
        json.dump(idm, fh, ensure_ascii=False, indent=1)

    c = snap["counts"]
    print("sites %(sites)d · accounts %(accounts)d · chains %(chains)d · research contacts %(research_contacts)d · "
          "issues %(issues)d · areas %(areas)d" % c)
    if removed:
        print("%d IDs no longer in the research files (kept, shown as 'not in research')" % len(removed))

if __name__ == "__main__":
    sys.exit(main())
