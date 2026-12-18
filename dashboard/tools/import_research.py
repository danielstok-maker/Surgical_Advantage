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

def parse_zip(addr, state, strict=False):
    """ZIP of an address. First choice: the first ZIP written after the state code ("FL 32159", ZIP+4 → its first 5).
    Otherwise the first bare 5-digit group that isn't a street number (a street number is followed by a word:
    "13838 N US Hwy 441" is not a ZIP). strict=True: only the state-code form."""
    m = re.search(r"\b" + state + r"\s+(\d{5})(?:-\d{4})?\b", addr or "")
    if m or strict: return m.group(1) if m else ""
    ms = re.findall(r"\b(\d{5})(?:-\d{4})?\b(?!\s*[A-Za-z])", addr or "")
    return ms[0] if ms else ""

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
    """(url, note, status): status is "found", "none_found" (researched: the practice has no site) or "unknown"."""
    w = (w or "").strip()
    low = w.lower()
    if low.startswith("none found"):
        return "", w, "none_found"
    if not w or low.startswith("not confirmed") or low.startswith("not public"):
        return "", w, "unknown"
    return w, "", "found"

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
    n = f.get("facility", "").lower()
    if re.search(r"endoscopy|colonoscopy|gastro", n): return "GI ASC"
    if re.search(r"surgery|surgical", n): return "Multi-specialty ASC"
    if re.search(r"heart|cardi", n): return "Vascular / IR / OBL"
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

def chains_md_parents():
    """Parent names from coordination/chains.md (read-only): the first cell of each table row, bold part and full text."""
    path = os.path.join(ROOT, "coordination", "chains.md")
    names = {}
    if not os.path.exists(path):
        return names
    for line in open(path, encoding="utf-8"):
        if not line.startswith("| ") or line.startswith("| Parent") or line.startswith("| Group") or line.startswith("| Platform") or line.startswith("|---"):
            continue
        cell = line.split("|")[1].strip()
        bold = re.findall(r"\*\*(.+?)\*\*", cell)
        plain = re.sub(r"\*\*", "", cell).strip()
        for n in bold + [plain, re.split(r"\s+\(", plain)[0]]:
            if n and len(n) < 90:
                names[norm(n)] = bold[0] if bold else re.split(r"\s+\(", plain)[0]
    return names
CHAINS_MD = chains_md_parents()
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
    if norm(raw) in CHAINS_MD:                       # exact parent name from coordination/chains.md
        return CHAINS_MD[norm(raw)], [], unsure, True
    name = re.split(r"\s+\(|\s+–\s+|;|\s+/\s+", raw)[0].strip()
    if norm(name) in CHAINS_MD:
        return CHAINS_MD[norm(name)], [], unsure, True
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
        note = ""
        pm = re.search(r"\(([^)]*)\)\s*$", role)
        if pm:
            note = pm.group(1); role = role[:pm.start()].strip()
        # "Dr. A, DO and Dr. B, MD" or "Drs. A (10%), B (5%)": one contact each
        names = [name]
        if re.search(r"\s+and\s+Dr\.?\s", name):
            names = re.split(r"\s+and\s+(?=Dr\.?\s)", name)
        elif re.match(r"^Drs\.?\s", name):
            names = ["Dr. " + re.sub(r"\s*\([^)]*\)", "", x).strip() for x in re.split(r",\s*|\s+and\s+", re.sub(r"^Drs\.?\s+", "", name)) if x.strip()]
        for nm in names:
            nm = nm.strip().rstrip(",")
            if re.search(r"supply chain|not public|procurement|corporate", nm, re.I):
                continue
            if not re.match(r"^(Dr\.?\s)?[A-Z][\w.'’-]+(\s+[A-Z][\w.'’-]*\.?)+", nm) or len(nm) > 70:
                continue
            out.append({"name": nm, "role": role.strip().rstrip(","), "source_note": note})
    return out[:8]

def contact_role_kind(role, name=""):
    r = role.lower()
    if re.search(r"owner|founder|president|ceo|managing partner|shareholder", r): return "Owner / physician"
    if re.search(r"administrator|director of operations|practice manager|office manager|coo", r): return "Administrator"
    if re.search(r"materials|supply|purchasing|procurement", r): return "Materials manager"
    if re.search(r"medical director|lab director", r): return "Medical director"
    if re.search(r"cfo|finance", r): return "Finance"
    if re.search(r"director|manager|executive|operations|business office|chief", r): return "Administrator"
    if r.startswith("dr") or re.search(r"surgeon|radiolog|cardiolog|physician|ologist|\bmd\b|\bdo\b|partner|member", r): return "Physician"
    if re.search(r"nurse|\brn\b|charge", r): return "Clinical staff"
    if name.startswith("Dr"): return "Physician"
    if re.search(r"official|npi", r): return "Administrator"
    return "Other"

# ---------------------------------------------------------------- extra sites and other states

FULL_ADDR = re.compile(r"(\d{1,6}[A-Za-z]?(?:-\d+)?\s+[A-Z0-9][^,;()]{2,60}?),\s*(?:(?:Suite|Ste|Unit|Fl|Floor|Bldg|Building|#)[^,;()]*,\s*)?"
                       r"([A-Z][A-Za-z .'-]{1,30}),\s*(NY|NJ|PA|CT|FL|MD|DE|MA|AL|GA|OH|VA|ME|RI|VT|NH)\s+(\d{5})")
STATE_NAMES = {"New York": "NY", "New Jersey": "NJ", "Pennsylvania": "PA", "Connecticut": "CT", "Florida": "FL"}

def extra_addresses(addr):
    """Full addresses (with ZIP) after the first one in the address field."""
    found = FULL_ADDR.findall(addr or "")
    out, seen = [], set()
    for street, city, st, z in found[1:]:
        k = street_norm(street) + z
        if k in seen: continue
        seen.add(k)
        out.append({"street": street.strip(), "city": city.strip(), "state": st, "zip": z,
                    "line": "%s, %s, %s %s" % (street.strip(), city.strip(), st, z)})
    return out

def mentioned_states(f, home):
    text = " ".join(str(f.get(k, "")) for k in ("address", "notes", "chain"))
    sts = set(re.findall(r"[A-Za-z.]+,\s*(NY|NJ|PA|CT|FL)\b(?!\.)", text))
    sts |= {v for k, v in STATE_NAMES.items() if k in text}
    sts |= set(re.findall(r"\b(NY|NJ|CT|FL)\b", f.get("notes", "")))  # PA is left out here: it is also "P.A."
    return sorted(sts - {home})

# ---------------------------------------------------------------- read research files

AREA_NOTES = {}

def read_json_areas():
    rows = []
    for path in sorted(glob.glob(os.path.join(ROOT, "states", "*", "*", "prospects.json"))):
        d = json.load(open(path))
        folder = os.path.basename(os.path.dirname(path))
        st = d.get("state") or path.split(os.sep)[-3]
        AREA_NOTES[st + "/" + folder] = {"state": st, "area": d.get("area", folder), "searched_on": d.get("searched_on", ""), "notes": d.get("notes", "")}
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

def assign_ids(rows, idm, now):
    """Permanent site IDs for every research row. Pass 1: exact name + ZIP. Pass 2 (rows still unmatched):
    phone + ZIP, then street + ZIP, among IDs nobody has claimed. Pass 3: a row matched by name to a recently
    created ID takes back an older, now-unclaimed ID with the same phone + ZIP (or street + ZIP and a shared name
    word), i.e. a facility that was renamed in the research. The newer ID is retired ("merged_into")."""
    keys = []
    for f in rows:
        st = f["_state"]; addr1 = first_address(f.get("address", ""))
        keys.append({"st": st, "zip": parse_zip(addr1, st) or parse_zip(f.get("address", ""), st, True) or parse_zip(f.get("address", ""), st), "name_n": norm(f["facility"]),
                     "phone10": first_phone(f.get("phone", "")), "street_n": street_norm(f.get("address", "")),
                     "words": set(w for w in re.findall(r"[a-z]{4,}", f["facility"].lower()) if w not in ("center", "surgery", "surgical", "medical", "associates", "vascular", "group"))})
    live = [e for e in idm["sites"] if not e.get("merged_into")]
    claimed, hits = set(), [None] * len(rows)
    def pick(cands):
        cands = [e for e in cands if e["site_id"] not in claimed]
        return cands[0] if len(cands) == 1 else None
    for i, k in enumerate(keys):
        e = pick([e for e in live if e["state"] == k["st"] and e["name_n"] == k["name_n"] and e["zip"] == k["zip"]])
        if e: hits[i] = e; claimed.add(e["site_id"])
    for test in (lambda e, k: k["phone10"] and e["phone10"] == k["phone10"] and e["zip"] == k["zip"],
                 lambda e, k: k["street_n"] and e["street_n"] == k["street_n"] and e["zip"] == k["zip"],
                 lambda e, k: k["phone10"] and e["phone10"] == k["phone10"] and e["name_n"] == k["name_n"],    # moved: same name + phone, new address
                 lambda e, k: e["name_n"] == k["name_n"] and (not e["zip"] or not k["zip"]),                   # address filled in where there was no ZIP
                 lambda e, k: e["name_n"] == k["name_n"]):                                                     # address corrected: same name, only one such unclaimed ID
        for i, k in enumerate(keys):
            if hits[i]: continue
            e = pick([e for e in live if e["state"] == k["st"] and test(e, k)])
            if e: hits[i] = e; claimed.add(e["site_id"])
    for i, k in enumerate(keys):
        e = hits[i]
        if not e: continue
        older = [o for o in live if o["site_id"] not in claimed and o["state"] == k["st"] and o["site_id"] < e["site_id"] and (
                 (o["zip"] == k["zip"] and ((k["phone10"] and o["phone10"] == k["phone10"]) or (k["street_n"] and o["street_n"] == k["street_n"]
                      and k["words"] & set(re.findall(r"[a-z]{4,}", o.get("facility", "").lower())))))
                 or (k["phone10"] and o["phone10"] == k["phone10"] and o["name_n"] == k["name_n"]))]
        if len(older) == 1 and e.get("first_seen", "") >= older[0].get("first_seen", ""):
            o = older[0]
            e["merged_into"] = o["site_id"]; claimed.discard(e["site_id"])
            o.setdefault("renamed_from", []).append(o.get("facility", ""))
            hits[i] = o; claimed.add(o["site_id"])
    for i, (f, k) in enumerate(zip(rows, keys)):
        e = hits[i]
        if e:
            e.update(name_n=k["name_n"], zip=k["zip"], phone10=k["phone10"], street_n=k["street_n"], facility=f["facility"], area=f["_area_slug"], last_seen=now)
        else:
            e = {"site_id": "SI-%05d" % idm["next_site"], "account_id": "SA-%05d" % idm["next_account"],
                 "state": k["st"], "name_n": k["name_n"], "zip": k["zip"], "phone10": k["phone10"], "street_n": k["street_n"],
                 "facility": f["facility"], "area": f["_area_slug"], "first_seen": now, "last_seen": now}
            idm["next_site"] += 1; idm["next_account"] += 1
            idm["sites"].append(e)
        hits[i] = e; claimed.add(e["site_id"])
    return hits, claimed

# ---------------------------------------------------------------- Medicare office volume (coordination/medicare-seed, read-only)

def load_medicare():
    import csv
    out = {}
    for path in glob.glob(os.path.join(ROOT, "coordination", "medicare-seed", "[A-Z][A-Z].csv")):
        for r in csv.DictReader(open(path, encoding="utf-8")):
            k = street_norm(r.get("address", "")) + (r.get("zip") or "")[:5]
            try:
                rec = {"total": int(r.get("total_services") or 0), "pad": int(r.get("svc_pad") or 0), "vein": int(r.get("svc_vein") or 0),
                       "dialysis": int(r.get("svc_dialysis") or 0), "embo": int(r.get("svc_embo") or 0),
                       "doctors": int(r.get("n_doctors") or 0), "year": r.get("data_year", ""), "source": "CMS 2024 physician data (coordination/medicare-seed)"}
            except ValueError:
                continue
            if k and (k not in out or rec["total"] > out[k]["total"]):
                out[k] = rec
    return out
MEDICARE = {}

def medicare_for(f, addr1, zip5):
    m = MEDICARE.get(street_norm(addr1) + zip5)
    if m:
        return m
    t = re.search(r"Medicare 2024:\s*([\d,]+)\s+office ([^.;]*)", f.get("notes", ""))
    if t:
        return {"total": int(t.group(1).replace(",", "")), "detail": t.group(2).strip(), "year": "2024", "source": "research notes"}
    return None

# ---------------------------------------------------------------- main

geo_skipped = []   # (facility, state, zip, zip's state): left off the map


def main():
    rows = read_json_areas() + read_brooklyn()
    idm = load_idmap()
    now = datetime.date.today().isoformat()
    claimed = set()

    sites, accounts, contacts, issues = [], [], [], []
    chain_members = {}

    MEDICARE.update(load_medicare())
    hits, claimed = assign_ids(rows, idm, now)
    for f, hit in zip(rows, hits):
        st = f["_state"]
        addr1 = first_address(f.get("address", ""))
        zip5 = hit["zip"]
        phone10 = hit["phone10"]

        parent, others, unsure, mapped = map_chain(f.get("chain", ""))
        chain_id = ""
        if parent:
            chain_id = "@" + parent       # real CH- ID assigned after all rows are read (so renames keep their ID)
            chain_members.setdefault(parent, []).append((hit["site_id"], f["tier"], unsure))  # primary sites only

        website, website_note, website_status = clean_website(f.get("website", ""))
        lat = lng = None
        if zipcodes and zip5:
            try:
                z = zipcodes.matching(zip5)
                # a ZIP from another state is a research typo: leave the site off the map rather than pin it in the wrong state
                if z and z[0].get("state") == st: lat, lng = float(z[0]["lat"]), float(z[0]["long"])
                elif z: geo_skipped.append((f.get("facility", ""), st, zip5, z[0].get("state")))
            except Exception:
                pass
        flags = find_flags(f)
        site = {
            "id": hit["site_id"], "account_id": hit["account_id"], "chain_id": chain_id,
            "facility": f["facility"], "tier": f["tier"], "type": f.get("type", ""), "category": category(f),
            "specialties": f.get("specialties", ""), "address": f.get("address", ""), "address_primary": addr1,
            "city": parse_city(f.get("address", ""), st), "zip": zip5, "state": st,
            "area": f["_area"], "area_slug": f["_area_slug"],
            "phone": f.get("phone", ""), "phone_primary": phone10, "website": website, "website_note": website_note, "website_status": website_status,
            "email": f.get("email", ""), "contact_text": f.get("contact", ""), "notes": f.get("notes", ""),
            "chain_raw": f.get("chain", ""), "chain_parent": parent, "chain_others": others, "chain_unsure": unsure,
            "research_status": f.get("status", ""), "sources": f.get("sources", []), "flags": flags,
            "size_signal": size_signal(f), "lat": lat, "lng": lng, "geo_precision": "zip" if lat else "",
            "source_file": f["_source_file"], "searched_on": f["_searched_on"],
            "first_seen": hit["first_seen"], "last_seen": now,
            "kind": "primary", "mentioned_states": mentioned_states(f, st),
            "referral_source": (f.get("notes", "") or "").startswith("Referral source:"),
            "medicare": medicare_for(f, addr1, zip5), "_extras": extra_addresses(f.get("address", "")),
        }
        sites.append(site)

        # An account per site to start with (reps merge later). Tier C sites of a chain still get an account,
        # but the pitch (opportunity) goes to the chain's corporate account.
        accounts.append({
            "id": hit["account_id"], "kind": "facility", "name": f["facility"], "tier": f["tier"],
            "category": site["category"], "state": st, "area": f["_area"], "area_slug": f["_area_slug"],
            "chain_id": chain_id, "site_ids": [hit["site_id"]],
            "pitch_via_chain": bool(chain_id and f["tier"] == "C") and not (f.get("notes", "") or "").startswith("Referral source:"),
            "referral_source": (f.get("notes", "") or "").startswith("Referral source:"),
            "suggested_priority": "P3" if (f.get("notes", "") or "").startswith("Referral source:") else {"A": "P1", "B": "P2"}.get(f["tier"], "P3"),
        })

        for i, c in enumerate(parse_contacts(f.get("contact", ""))):
            cid = "RC-" + hashlib.sha1((hit["site_id"] + norm(c["name"])).encode()).hexdigest()[:8]
            contacts.append({"id": cid, "account_id": hit["account_id"], "site_id": hit["site_id"],
                             "name": c["name"], "role": c["role"], "role_kind": contact_role_kind(c["role"], c["name"]),
                             "phone": "", "email": "", "source": "research", "verified": False,
                             "source_note": c["source_note"], "sources": f.get("sources", [])[:3]})

        if not mapped and f.get("chain"):
            issues.append({"kind": "chain_unmapped", "site_id": hit["site_id"], "detail": f["chain"]})
        if f["chain"] and unsure:
            issues.append({"kind": "chain_unsure", "site_id": hit["site_id"], "detail": f["chain"]})
        if website_status == "unknown":
            issues.append({"kind": "website_missing", "site_id": hit["site_id"], "detail": website_note or "blank"})
        for fl in flags:
            issues.append({"kind": fl["kind"], "site_id": hit["site_id"], "detail": fl["field"] + ": " + fl["text"]})

    # Extra sites: further full addresses in a facility's address field become their own Site under the same
    # account (marked "listed in research address – verify"); area is the nearest researched site's area.
    idm.setdefault("extras", {})
    primary_by_addr = {street_norm(x["address_primary"]) + x["zip"]: x["id"] for x in sites if x["zip"]}
    acc_by_id = {a["id"]: a for a in accounts}
    def nearest_area(st, lat, lng):
        best = None
        for x in sites:
            if x["state"] != st or x["lat"] is None or x.get("kind") != "primary": continue
            d = (x["lat"] - lat) ** 2 + (x["lng"] - lng) ** 2
            if best is None or d < best[0]: best = (d, x["area"], x["area_slug"])
        return (best[1], best[2]) if best else ("", "")
    extra_sites = []
    for x in list(sites):
        for e in x.pop("_extras", []):
            key = street_norm(e["street"]) + e["zip"]
            other = primary_by_addr.get(key)
            if other and other != x["id"]:
                x.setdefault("also_listed_as", []).append(other); continue
            if key == street_norm(x["address_primary"]) + x["zip"]: continue
            k = x["id"] + "|" + key
            sid = idm["extras"].get(k)
            if not sid:
                sid = idm["extras"][k] = "SI-%05d" % idm["next_site"]; idm["next_site"] += 1
            lat = lng = None
            if zipcodes:
                try:
                    z = zipcodes.matching(e["zip"])
                    if z and z[0].get("state") == e["state"]: lat, lng = float(z[0]["lat"]), float(z[0]["long"])
                except Exception: pass
            area, slug = (x["area"], x["area_slug"]) if e["state"] == x["state"] and lat is None else nearest_area(e["state"], lat, lng) if lat is not None else ("", "")
            extra_sites.append({
                "id": sid, "account_id": x["account_id"], "chain_id": x["chain_id"], "kind": "extra", "parent_site_id": x["id"],
                "facility": x["facility"] + " – " + e["city"], "tier": x["tier"], "type": x["type"], "category": x["category"],
                "specialties": "", "address": e["line"], "address_primary": e["line"], "city": e["city"], "zip": e["zip"], "state": e["state"],
                "area": area, "area_slug": slug, "area_estimated": True,
                "phone": "", "phone_primary": "", "website": "", "website_note": "", "email": "", "contact_text": "",
                "notes": "Listed in the research address of " + x["facility"] + " (" + x["id"] + "): verify it's their site.",
                "chain_raw": x["chain_raw"], "chain_parent": x["chain_parent"], "chain_others": [], "chain_unsure": x["chain_unsure"],
                "research_status": "", "sources": x["sources"], "flags": [{"kind": "verify", "field": "address", "text": "Extra site taken from the research address: verify"}],
                "size_signal": [], "lat": lat, "lng": lng, "geo_precision": "zip" if lat else "",
                "source_file": x["source_file"], "searched_on": x["searched_on"], "first_seen": now, "last_seen": now, "mentioned_states": [],
                "website_status": "", "referral_source": False, "medicare": MEDICARE.get(street_norm(e["street"]) + e["zip"]),
            })
            acc_by_id[x["account_id"]]["site_ids"].append(sid)
    sites.extend(extra_sites)
    by_site = {x["id"]: x for x in sites}
    for a in accounts:
        if a["kind"] != "facility": continue
        ss = [by_site[i] for i in a["site_ids"]]
        a["states"] = sorted({x["state"] for x in ss})
        a["areas"] = sorted({x["area"] for x in ss if x["area"]})
        a["mentioned_states"] = sorted(set(ss[0].get("mentioned_states", [])) - set(a["states"]))
        a["multi_state"] = len(a["states"]) > 1 or bool(a["mentioned_states"])
        med = [x["medicare"] for x in ss if x.get("medicare")]
        if med:
            a["medicare_total"] = sum(m["total"] for m in med)
            a["medicare_mix"] = {k: sum(m.get(k, 0) for m in med) for k in ("pad", "vein", "dialysis", "embo")}
        if len(ss) > 1: a["extra_sites"] = len(ss) - 1

    # Permanent chain IDs. A parent seen before keeps its ID; a parent renamed in the research (same sites, new
    # name) takes over the old ID; only a truly new parent gets a new one.
    used = set(chain_members)
    for parent in sorted(chain_members):
        if parent in idm["chains"]:
            continue
        mine = {sid for sid, _, _ in chain_members[parent]}
        def similar(a, b):
            na, nb = norm(a), norm(b)
            if na.startswith(nb) or nb.startswith(na): return True
            wa = [w for w in re.findall(r"[A-Za-z]+", a) if w.lower() not in ("the", "of", "and", "llc", "inc")]
            wb = [w for w in re.findall(r"[A-Za-z]+", b) if w.lower() not in ("the", "of", "and", "llc", "inc")]
            ia, ib = "".join(w[0] for w in wa).lower(), "".join(w[0] for w in wb).lower()
            return bool(wa and wb) and (wa[0].lower() == wb[0].lower() or na[:len(ib)] == ib or nb[:len(ia)] == ia)
        best = None
        for old, rec in idm["chains"].items():   # a renamed parent: similar name and shares sites, or shares 2+ sites
            if old in used or rec.get("retired"): continue
            o = len(mine & set(rec.get("site_ids", [])))
            if (o and similar(parent, old)) or o >= 2:
                if best is None or o > best[1]: best = (old, o)
        best = best and best[0]
        if best:
            rec = idm["chains"].pop(best)
            rec.setdefault("renamed_from", []).append(best)
            idm["chains"][parent] = rec
        else:
            idm["chains"][parent] = {"chain_id": "CH-%04d" % idm["next_chain"], "account_id": "SA-%05d" % idm["next_account"]}
            idm["next_chain"] += 1; idm["next_account"] += 1
    for parent in used:
        idm["chains"][parent]["site_ids"] = sorted({sid for sid, _, _ in chain_members[parent]})
    for old, rec in idm["chains"].items():
        if old not in used: rec["unused_since"] = rec.get("unused_since") or now
        else: rec.pop("unused_since", None)
    cid = lambda x: idm["chains"][x[1:]]["chain_id"] if x.startswith("@") else x
    for x in sites: x["chain_id"] = cid(x["chain_id"]) if x["chain_id"] else ""
    for a in accounts: a["chain_id"] = cid(a["chain_id"]) if a["chain_id"] else ""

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
                       "areas": sorted(set(s["area"] for s in sites if s["chain_parent"] == parent and s["area"]))})
        accounts.append({"id": ch["account_id"], "kind": "corporate", "name": parent + " (corporate)",
                         "tier": "C" if "C" in tiers else min(tiers), "category": "Corporate / chain",
                         "state": "", "area": "", "area_slug": "", "chain_id": ch["chain_id"], "site_ids": ids,
                         "pitch_via_chain": False, "has_c_sites": "C" in tiers,
                         "states": sorted(set(s["state"] for s in sites if s["chain_parent"] == parent and s.get("kind") == "primary")),
                         "multi_state": len(set(s["state"] for s in sites if s["chain_parent"] == parent and s.get("kind") == "primary")) > 1,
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
            if s.get("kind") != "primary": continue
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

    removed = [s for s in idm["sites"] if s["site_id"] not in claimed and not s.get("merged_into")]

    snap = {
        "generated_on": now, "generated_at": datetime.datetime.now().isoformat(timespec="seconds"),
        "counts": {"sites": len(sites), "accounts": len(accounts), "chains": len(chains),
                   "research_contacts": len(contacts), "issues": len(issues),
                   "extra_sites": sum(1 for s in sites if s.get("kind") == "extra"),
                   "areas": len(set((s["state"], s["area_slug"]) for s in sites if s.get("kind") == "primary"))},
        "areas": sorted({(s["state"], s["area"], s["area_slug"]) for s in sites if s.get("kind") == "primary"}),
        "area_notes": AREA_NOTES,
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
    for g in geo_skipped:
        print("not on the map: %s (%s) has ZIP %s, which is in %s" % g)

if __name__ == "__main__":
    sys.exit(main())
