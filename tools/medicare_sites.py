#!/usr/bin/env python3
"""Seed lists of office-based peripheral vascular sites from public Medicare data.

Finds outpatient (office, place of service "O") sites doing peripheral vascular
procedures in our states, the way AcuityMD-style tools do, from:

  * CMS "Medicare Physician & Other Practitioners - by Provider and Service"
    (data.cms.gov data-api, filtered by state and HCPCS code)
  * CMS "Revalidation Clinic Group Practice Reassignment" (the Medicare group
    each doctor bills through)
  * NPPES NPI registry API (organization names registered at each address)

Usage:
    python3 tools/medicare_sites.py                       # all 5 states, latest year
    python3 tools/medicare_sites.py --states NY NJ --year 2024
    python3 tools/medicare_sites.py --no-nppes            # skip the name lookups

Outputs (in coordination/medicare-seed/):
    <ST>.csv           office sites, one row per address, ranked by volume
    <ST>_facility.csv  doctors billing the same codes in facilities (ASC follow-up)
    README.md          is written by hand; `--summary` prints the tables it uses

Raw API pulls are cached in coordination/medicare-seed/.cache/ (gitignored).
Standard library only. Zip -> county comes from coordination/medicare-seed/
zip_county.csv (built once from the `zipcodes` PyPI package if missing).

Nothing here emails, calls or submits anything: it only reads public APIs.
"""

import argparse
import concurrent.futures as cf
import csv
import glob
import hashlib
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request
from collections import Counter, defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "coordination", "medicare-seed")
CACHE = os.path.join(OUT_DIR, ".cache")
ZIP_COUNTY = os.path.join(OUT_DIR, "zip_county.csv")

CATALOG_URL = "https://data.cms.gov/data.json"
API = "https://data.cms.gov/data-api/v1/dataset/{id}/data"
NPPES = "https://npiregistry.cms.hhs.gov/api/"
PUF_TITLE = "Medicare Physician & Other Practitioners - by Provider and Service"
REASSIGN_TITLE = "Revalidation Clinic Group Practice Reassignment"

# ---------------------------------------------------------------- codes
def _rng(a, b, prefix=""):
    return [f"{prefix}{i}" for i in range(a, b + 1)]

CODE_GROUPS = {
    "pad": [str(c) for c in range(37220, 37236)],          # PAD revascularization
    "lith_ath_c": _rng(9764, 9775, "C"),                    # lithotripsy/atherectomy C-codes
    "vein": ["36473", "36474", "36475", "36476", "36478", "36479", "36482", "36483"],
    "dialysis": [str(c) for c in range(36901, 36910)],      # dialysis access
    "embo": ["37241", "37242", "37243", "37244"],           # embolization incl. UFE
}
CODE_TO_GROUP = {c: g for g, cs in CODE_GROUPS.items() for c in cs}
GROUP_LABEL = {
    "pad": "PAD revasc 37220-37235",
    "lith_ath_c": "C9764-C9775",
    "vein": "vein ablation",
    "dialysis": "dialysis access 36901-36909",
    "embo": "embolization 37241-37244",
}

# ---------------------------------------------------------------- areas
# Board areas by county (zipcodes package county names, without " County").
AREAS = {
    "NY": {
        "brooklyn": ["Kings"], "queens": ["Queens"], "manhattan": ["New York"],
        "bronx": ["Bronx"], "staten-island": ["Richmond"],
        "long-island": ["Nassau", "Suffolk"], "westchester": ["Westchester"],
        "hudson-valley": ["Rockland", "Orange", "Putnam", "Dutchess", "Ulster", "Sullivan"],
        "albany": ["Albany", "Rensselaer", "Schenectady", "Saratoga", "Warren",
                   "Washington", "Columbia", "Greene"],
        "buffalo": ["Erie", "Niagara", "Chautauqua"],
        "rochester": ["Monroe", "Ontario", "Wayne", "Livingston", "Genesee", "Orleans"],
        "syracuse": ["Onondaga", "Oneida", "Cortland", "Madison", "Oswego", "Cayuga"],
    },
    "NJ": {
        "north-jersey": ["Bergen", "Essex", "Hudson", "Passaic", "Morris", "Union"],
        "central-jersey": ["Middlesex", "Monmouth", "Somerset", "Mercer", "Ocean"],
        "south-jersey": ["Camden", "Burlington", "Gloucester", "Atlantic", "Cape May",
                         "Cumberland", "Salem"],
    },
    "PA": {
        "philadelphia": ["Philadelphia", "Bucks", "Chester", "Delaware", "Montgomery"],
        "pittsburgh": ["Allegheny", "Butler", "Washington", "Westmoreland", "Beaver"],
        "lehigh-valley": ["Lehigh", "Northampton"],
        "harrisburg-lancaster-york": ["Dauphin", "Cumberland", "Lancaster", "York"],
        "scranton-wilkes-barre": ["Lackawanna", "Luzerne"],
        "erie": ["Erie", "Crawford", "Warren"],
        "venango-mercer": ["Venango", "Mercer"],
    },
    "CT": {
        "fairfield": ["Fairfield"], "new-haven": ["New Haven"], "hartford": ["Hartford"],
        "middlesex": ["Middlesex"], "new-london": ["New London"],
        "litchfield": ["Litchfield"], "tolland-windham": ["Tolland", "Windham"],
    },
    "FL": {
        "miami-dade-broward": ["Miami-Dade", "Broward"],
        "palm-beach": ["Palm Beach"],
        "tampa-bay": ["Hillsborough", "Pinellas", "Pasco", "Polk"],
        "orlando": ["Orange", "Seminole", "Osceola", "Lake"],
        "jacksonville": ["Duval", "St. Johns", "Clay", "Nassau"],
        "fort-myers-naples": ["Lee", "Collier"],
        "sarasota-bradenton": ["Sarasota", "Manatee"],
        "charlotte": ["Charlotte"],
        "space-coast": ["Brevard", "Indian River"],
        "gainesville-ocala": ["Alachua", "Marion", "Sumter", "Citrus"],
        "tallahassee": ["Leon", "Gadsden", "Wakulla", "Jefferson"],
        "pensacola": ["Escambia", "Santa Rosa", "Okaloosa", "Walton"],
        "panama-city": ["Bay", "Gulf", "Washington", "Jackson", "Calhoun"],
    },
}

# Tier-C candidates: chains, corporate and PE-owned brands (see coordination/chains.md).
CHAIN_PATTERNS = [
    (r"USA (VASCULAR|VEIN|FIBROID)|VEIN CLINICS OF AMERICA|K ?(&|AND) ?H MEDICAL"
     r"|PROFESSIONAL MEDICAL SERVICES|USA CLINICS|MODERN VEIN CARE", "USA Clinics Group"),
    (r"METRO VEIN", "Metro Vein Centers"),
    (r"VEIN TREATMENT CLINIC|VIP MEDICAL|NJ VEIN & COSMETIC", "VIP Medical Group"),
    (r"CENTER FOR VEIN RESTORATION|\bCVR\b", "Center for Vein Restoration"),
    (r"AMERICAN ACCESS CARE|AZURA|AAA VASCULAR|RENAL FOCUS|FRESENIUS|FMC VASCULAR"
     r"|LIFELINE VASCULAR", "Azura Vascular Care / Fresenius"),
    (r"LIFELINE|RMS LIFELINE|ADVANCED ACCESS MEDICAL CARE", "RMS Lifeline"),
    (r"UNITED VEIN", "United Vein & Vascular Centers"),
    (r"DAVITA|VASCULAR ACCESS CENTERS? OF|VASCULAR ACCESS CENTER LP", "DaVita / VAC (verify)"),
    (r"RADIOLOGY PARTNERS|MIAMI VASCULAR SPECIALISTS", "Radiology Partners"),
    (r"PHYSICIANS VEIN CLINICS", "Physicians Vein Clinics"),
    (r"PANORAMIC|FLORIDA KIDNEY PHYSICIANS", "Panoramic Health"),
    (r"VILLAGEMD|STARLING", "VillageMD"),
    (r"OPTUM", "Optum"),
]
CHAIN_RES = [(re.compile(p), name) for p, name in CHAIN_PATTERNS]
HOSPITAL_RE = re.compile(
    r"\b(HOSPITALS?|HEALTH SYSTEM|UNIVERSITY|UNIV|NORTHWELL|NORTH SHORE-LIJ|NYU|NEW YORK UNIVERSITY"
    r"|MOUNT SINAI|MONTEFIORE|HACKENSACK|ATLANTICARE|VIRTUA|COOPER|RWJ|BARNABAS|JEFFERSON"
    r"|PENN MEDICINE|UPMC|GEISINGER|ST\.? LUKE'?S|LEHIGH VALLEY|YALE|HARTFORD HEALTHCARE|BAPTIST"
    r"|ADVENTHEALTH|ADVENT HEALTH|ORLANDO HEALTH|HCA|TENET|MEMORIAL|BAYCARE|TRINITY HEALTH"
    r"|ALLEGHENY HEALTH|WELLSPAN|COLUMBIA|CORNELL|PRESBYTERIAN|LANGONE|FACULTY PRACTICE"
    r"|MAIMONIDES|SUNY|STONY BROOK|ROCHESTER REGIONAL|MEDICAL CENTER CORPORATION|VAMC|WESTCHESTER MEDICAL"
    r"|PHYSICIAN AFFILIATE GROUP|METROPOLITAN MEDICAL PRACTICE PLAN|OPTUM|MAYO|CLEVELAND CLINIC"
    r"|MOFFITT|JACKSON HEALTH|BROWARD HEALTH|MEMORIAL HEALTHCARE|LEE HEALTH|SARASOTA MEMORIAL"
    r"|NEMOURS|UF HEALTH|UNIVERSITY OF FLORIDA|TALLAHASSEE MEMORIAL|ASCENSION|AHN|INTERFAITH"
    r"|BROOKDALE|CALVARY|KINGS PHYSICIAN SERVICES|HUNTERDON MEDICAL|DOWNSTATE)\b"
)

# ---------------------------------------------------------------- http + cache
def _cache_path(kind, key):
    h = hashlib.sha1(key.encode()).hexdigest()[:16]
    d = os.path.join(CACHE, kind)
    os.makedirs(d, exist_ok=True)
    return os.path.join(d, h + ".json")


def get_json(url, kind="misc", retries=5, use_cache=True):
    path = _cache_path(kind, url)
    if use_cache and os.path.exists(path):
        with open(path) as f:
            return json.load(f)
    last = None
    for i in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "medicare-sites/1.0"})
            with urllib.request.urlopen(req, timeout=120) as r:
                data = json.loads(r.read().decode("utf-8"))
            with open(path, "w") as f:
                json.dump(data, f)
            return data
        except Exception as e:  # network hiccup / rate limit: back off
            last = e
            time.sleep(2 ** i)
    raise RuntimeError(f"GET failed after {retries} tries: {url}: {last}")


def qs(params):
    return urllib.parse.urlencode(params, quote_via=urllib.parse.quote)


# ---------------------------------------------------------------- catalog
def catalog():
    path = os.path.join(CACHE, "data.json")
    os.makedirs(CACHE, exist_ok=True)
    if not os.path.exists(path) or time.time() - os.path.getmtime(path) > 7 * 86400:
        urllib.request.urlretrieve(CATALOG_URL, path)
    with open(path) as f:
        return json.load(f)["dataset"]


def puf_dataset_ids(year=None):
    """Return {year: [api dataset ids]} for the by-provider-and-service file."""
    out = defaultdict(list)
    for ds in catalog():
        if not ds["title"].startswith(PUF_TITLE):
            continue
        for d in ds.get("distribution", []):
            url = d.get("accessURL", "")
            t = d.get("temporal") or []
            if isinstance(t, list) and t:
                t = t[0].get("startDate", "")
            if "/data-api/" in url and t:
                y = int(str(t)[:4])
                out[y].append(url.split("/dataset/")[1].split("/")[0])
    if not out:
        sys.exit("Could not find the PUF in the data.cms.gov catalog")
    return out


def reassign_dataset_id():
    """Latest monthly release of the reassignment file."""
    best = None
    for ds in catalog():
        if ds["title"].startswith(REASSIGN_TITLE):
            for d in ds.get("distribution", []):
                url = d.get("accessURL", "")
                if "/data-api/" in url:
                    stamp = d.get("modified", "")
                    if best is None or stamp >= best[0]:
                        best = (stamp, url.split("/dataset/")[1].split("/")[0])
    return best[1] if best else None


# ---------------------------------------------------------------- pulls
def pull_puf(ds_id, state, code):
    rows, off = [], 0
    while True:
        url = API.format(id=ds_id) + "?" + qs({
            "filter[Rndrng_Prvdr_State_Abrvtn]": state, "filter[HCPCS_Cd]": code,
            "size": 5000, "offset": off})
        page = get_json(url, "puf")
        rows.extend(page)
        if len(page) < 5000:
            return rows
        off += 5000


def pull_all(ds_id, states, workers=8):
    jobs = [(s, c) for s in states for c in CODE_TO_GROUP]
    out = []
    with cf.ThreadPoolExecutor(workers) as ex:
        for rows in ex.map(lambda sc: pull_puf(ds_id, *sc), jobs):
            out.extend(rows)
    return out


def reassignments(ds_id, npi):
    if not ds_id:
        return []
    url = API.format(id=ds_id) + "?" + qs({"filter[Individual NPI]": npi, "size": 100})
    try:
        return get_json(url, "reassign")
    except RuntimeError:
        return []


def nppes_orgs_in_zip(zip5, state):
    """All type-2 NPIs with a practice LOCATION in this zip (max ~1200)."""
    out = []
    for skip in range(0, 1200, 200):
        url = NPPES + "?" + qs({"version": "2.1", "enumeration_type": "NPI-2",
                                "postal_code": zip5, "state": state,
                                "address_purpose": "LOCATION", "limit": 200, "skip": skip})
        try:
            page = get_json(url, "nppes")
        except RuntimeError:
            break
        res = page.get("results") or []
        out.extend(res)
        if len(res) < 200:
            break
    return out


def nppes_org_by_name(name, state):
    """NPPES type-2 records for a billing group's legal name in a state."""
    clean = re.sub(r"[^A-Za-z0-9&' -]", " ", name)
    clean = " ".join(clean.split())
    for q in (clean, " ".join(clean.split()[:3]) + "*"):
        url = NPPES + "?" + qs({"version": "2.1", "enumeration_type": "NPI-2",
                                "organization_name": q, "state": state, "limit": 50})
        try:
            res = get_json(url, "nppes_name").get("results") or []
        except RuntimeError:
            res = []
        if res:
            return res
    return []


def location_of(rec):
    for a in rec.get("addresses", []):
        if a.get("address_purpose") == "LOCATION":
            return a
    return {}


# ---------------------------------------------------------------- normalizing
ABBR = {
    "STREET": "ST", "AVENUE": "AVE", "AV": "AVE", "PARKWAY": "PKWY", "PKY": "PKWY",
    "ROAD": "RD", "BOULEVARD": "BLVD", "DRIVE": "DR", "PLACE": "PL", "LANE": "LN",
    "COURT": "CT", "TERRACE": "TER", "HIGHWAY": "HWY", "TURNPIKE": "TPKE", "TPK": "TPKE",
    "SQUARE": "SQ", "CIRCLE": "CIR", "EXPRESSWAY": "EXPY", "PLAZA": "PLZ", "TRAIL": "TRL",
    "EAST": "E", "WEST": "W", "NORTH": "N", "SOUTH": "S", "SAINT": "ST", "MOUNT": "MT",
    "FIRST": "1ST", "SECOND": "2ND", "THIRD": "3RD", "FOURTH": "4TH", "FIFTH": "5TH",
    "SIXTH": "6TH", "SEVENTH": "7TH", "EIGHTH": "8TH", "NINTH": "9TH", "TENTH": "10TH",
    "CENTRE": "CTR", "CENTER": "CTR", "ROUTE": "RTE", "RT": "RTE",
}
SUITE_RE = re.compile(
    r"\b(SUITE|STE|FL|FLOOR|FLR|UNIT|RM|ROOM|BLDG|BUILDING|APT|LEVEL|LOWER LEVEL|LL|DEPT)\b.*$"
    r"|#.*$|\b(\d+(ST|ND|RD|TH)|FIRST|SECOND|THIRD|FOURTH|FIFTH|SIXTH|GROUND) (FL|FLR|FLOOR)\b.*$")


def norm_street(s):
    s = (s or "").upper().replace(".", "").replace(",", " ")
    s = SUITE_RE.sub("", s)
    s = re.sub(r"[^A-Z0-9 &/-]", " ", s)
    s = re.sub(r"\b(\d+)-(\d+)\b", r"\1-\2", s)  # keep Queens-style 111-29
    words = [ABBR.get(w, w) for w in s.split()]
    return " ".join(words).strip()


def site_key(street, zip5):
    return f"{norm_street(street)}|{(zip5 or '')[:5]}"


def num_word_key(street, zip5):
    """Looser key: house number + first street word + zip (for cross-file matching)."""
    w = norm_street(street).split()
    if len(w) < 2:
        return None
    return f"{w[0]} {w[1]}|{(zip5 or '')[:5]}"


def title_case(s):
    return " ".join(w.capitalize() if not re.match(r"^(LLC|PC|PLLC|PA|LLP|MD|DO|IR|II|III|NY|NJ|PC\.?)$", w)
                    else w for w in (s or "").split())


# ---------------------------------------------------------------- zip -> county
def load_zip_county():
    if not os.path.exists(ZIP_COUNTY):
        try:
            import zipcodes  # pip install zipcodes
        except ImportError:
            sys.exit("zip_county.csv missing and the `zipcodes` package is not installed "
                     "(pip install zipcodes)")
        with open(ZIP_COUNTY, "w", newline="") as f:
            w = csv.writer(f)
            w.writerow(["zip", "state", "county"])
            for z in zipcodes.list_all():
                if z["state"] in AREAS:
                    w.writerow([z["zip_code"], z["state"],
                                re.sub(r" (County|Parish)$", "", z.get("county") or "")])
    m = {}
    with open(ZIP_COUNTY) as f:
        for r in csv.DictReader(f):
            m[(r["state"], r["zip"])] = r["county"]
    return m


def area_for(state, county):
    for area, counties in AREAS.get(state, {}).items():
        if county in counties:
            return area
    return f"unassigned: {county or 'unknown'}"


# ---------------------------------------------------------------- already listed
ADDR_RE = re.compile(r"(\d+[A-Z]?(?:-\d+)?)\s+([A-Za-z0-9][^,;()]*?),[^;]*?\b(\d{5})\b")


def listed_index():
    """Address keys and names already in states/ files and coordination/chains.md."""
    addr, names = {}, {}
    files = glob.glob(os.path.join(ROOT, "states", "*", "*", "prospects.json"))
    for fp in files:
        rel = os.path.relpath(os.path.dirname(fp), os.path.join(ROOT, "states"))
        try:
            d = json.load(open(fp))
        except Exception:
            continue
        for fac in d.get("facilities", []):
            text = " ; ".join(str(fac.get(k, "")) for k in ("address", "notes"))
            for m in ADDR_RE.finditer(text):
                k = num_word_key(f"{m.group(1)} {m.group(2)}", m.group(3))
                if k:
                    addr.setdefault(k, set()).add(f"{rel} ({fac.get('tier', '?')})")
            nm = norm_name(fac.get("facility", ""))
            if len(nm) > 6:
                names.setdefault(nm, set()).add(rel)
    bk = os.path.join(ROOT, "states", "NY", "brooklyn", "brooklyn_gpo_outreach.md")
    if os.path.exists(bk):
        for line in open(bk):
            if line.startswith("| ") and re.match(r"\| \d+ \| [ABC] \|", line):
                cells = [c.strip() for c in line.split("|")]
                for m in ADDR_RE.finditer(cells[5] if len(cells) > 5 else ""):
                    k = num_word_key(f"{m.group(1)} {m.group(2)}", m.group(3))
                    if k:
                        addr.setdefault(k, set()).add(f"NY/brooklyn ({cells[2]})")
                nm = norm_name(cells[3])
                if len(nm) > 6:
                    names.setdefault(nm, set()).add("NY/brooklyn")
    chains = os.path.join(ROOT, "coordination", "chains.md")
    if os.path.exists(chains):
        for nm in re.findall(r"\*\*([^*]+)\*\*", open(chains).read()):
            n = norm_name(nm)
            if len(n) > 8 and not re.search(r"AREAS|STATES|PITCH|TIER", n):
                names.setdefault(n, set()).add("chains.md")
    return addr, names


def name_flags(name, listed, state):
    """Listed names that match: same state (or chains.md), and covering most of the words."""
    n = norm_name(name)
    out = set()
    if not n:
        return out
    nw = n.split()
    for ln, where in listed[1].items():
        lw = ln.split()
        if n == ln or (len(lw) >= 2 and len(lw) >= 0.7 * len(nw)
                       and re.search(r"\b" + re.escape(ln) + r"\b", n)):
            out |= {f"{w} (name)" for w in where if w == "chains.md" or w.startswith(state + "/")}
    return out


def norm_name(s):
    s = re.sub(r"\(.*?\)", "", (s or "").upper())
    s = re.sub(r"[^A-Z0-9 ]", " ", s)
    s = re.sub(r"\b(LLC|PLLC|PC|P C|PA|INC|LLP|MD|THE|OF|AND|GROUP|PRACTICE)\b", " ", s)
    return " ".join(s.split())


# ---------------------------------------------------------------- build
RELEVANT_ORG = re.compile(
    r"VASCULAR|VEIN|ENDOVASC|CARDIO|HEART|RADIOLOG|IMAGING|INTERVENTION|SURG|ACCESS|KIDNEY"
    r"|NEPHRO|LIMB|FIBROID|CIRCULAT|ARTER|AMBULATORY|DIAGNOSTIC|SPECT|NUCLEAR|MEDICAL")
DULL_ORG = re.compile(r"PHARMAC|SUPPLY|DME|AMBULANCE|TRANSPORT|LABORATOR|DENTAL|HOME CARE|HOSPICE")


def build_state(state, rows, zc, reassign_id, do_nppes, listed):
    office = [r for r in rows if r["Rndrng_Prvdr_State_Abrvtn"] == state and r["Place_Of_Srvc"] == "O"]
    facility = [r for r in rows if r["Rndrng_Prvdr_State_Abrvtn"] == state and r["Place_Of_Srvc"] == "F"]

    # --- doctors -> Medicare billing groups
    npis = sorted({r["Rndrng_NPI"] for r in office} | {r["Rndrng_NPI"] for r in facility})
    groups, raw_re = {}, {}
    with cf.ThreadPoolExecutor(8) as ex:
        for npi, res in zip(npis, ex.map(lambda n: reassignments(reassign_id, n), npis)):
            raw_re[npi] = res
            groups[npi] = sorted({title_case(x["Group Legal Business Name"]) for x in res
                                  if x.get("Group Legal Business Name")})

    def doc_name(r):
        if r["Rndrng_Prvdr_Ent_Cd"] == "O":
            return title_case(r["Rndrng_Prvdr_Last_Org_Name"])
        return f'{r["Rndrng_Prvdr_First_Name"]} {r["Rndrng_Prvdr_Last_Org_Name"]}'.strip()

    # --- office sites
    sites = {}
    for r in office:
        k = site_key(r["Rndrng_Prvdr_St1"], r["Rndrng_Prvdr_Zip5"])
        s = sites.setdefault(k, {
            "street": r["Rndrng_Prvdr_St1"], "city": r["Rndrng_Prvdr_City"],
            "zip": r["Rndrng_Prvdr_Zip5"], "svc": Counter(), "benes": 0,
            "docs": {}, "codes": Counter()})
        n = int(float(r["Tot_Srvcs"] or 0))
        g = CODE_TO_GROUP[r["HCPCS_Cd"]]
        s["svc"][g] += n
        s["codes"][r["HCPCS_Cd"]] += n
        s["benes"] += int(float(r["Tot_Benes"] or 0))
        s["docs"][r["Rndrng_NPI"]] = (doc_name(r), r["Rndrng_Prvdr_Type"])

    # --- NPPES orgs at each address
    by_zip = defaultdict(list)
    if do_nppes:
        zips = sorted({s["zip"] for s in sites.values()})
        with cf.ThreadPoolExecutor(6) as ex:
            for z, res in zip(zips, ex.map(lambda z: nppes_orgs_in_zip(z, state), zips)):
                by_zip[z] = res

    out = []
    for k, s in sites.items():
        street_norm = k.split("|")[0]
        orgs = []
        for o in by_zip.get(s["zip"], []):
            for a in o.get("addresses", []):
                if a.get("address_purpose") != "LOCATION":
                    continue
                if norm_street(a.get("address_1")) == street_norm:
                    b = o.get("basic", {})
                    nm = title_case(b.get("organization_name", ""))
                    dbas = [title_case(x.get("organization_name", "")) for x in o.get("other_names", [])
                            if x.get("organization_name")]
                    orgs.append({"name": nm, "dba": dbas, "npi": o.get("number"),
                                 "updated": b.get("last_updated", ""),
                                 "status": b.get("status", "A")})
        bill, bill_in = Counter(), Counter()
        for npi in s["docs"]:
            for g in groups.get(npi, []):
                bill[g] += 1
            for x in raw_re.get(npi, []):
                if x.get("Group State Code") == state:
                    bill_in[title_case(x["Group Legal Business Name"])] += 1
        bill_names = [g for g, _ in bill_in.most_common()] + \
                     [g for g, _ in bill.most_common() if g not in bill_in]

        # pick a site name: an org at the address that is also a billing group, else
        # the most relevant-looking org at the address, else the top billing group.
        bill_norm = {norm_name(g) for g in bill_names}
        def score(o):
            n = o["name"].upper()
            return (norm_name(o["name"]) in bill_norm,
                    bool(RELEVANT_ORG.search(n)) and not DULL_ORG.search(n),
                    o["updated"])
        orgs.sort(key=score, reverse=True)
        if orgs and (score(orgs[0])[0] or score(orgs[0])[1]):
            site_name = orgs[0]["name"]
        elif bill_in:
            ranked = sorted(bill_in, key=lambda g: (not HOSPITAL_RE.search(g.upper()),
                                                       bool(RELEVANT_ORG.search(g.upper())),
                                                       bill_in[g]), reverse=True)
            site_name = ranked[0] + " (billing group)"
        elif orgs:
            site_name = orgs[0]["name"]
        else:
            site_name = "; ".join(sorted({d[0] for d in s["docs"].values()})[:2]) + " (doctor)"
        org_names = []
        for o in orgs[:6]:
            org_names.append(o["name"] + (f" (dba {', '.join(o['dba'][:2])})" if o["dba"] else ""))

        county = zc.get((state, s["zip"]), "")
        blob = " | ".join([site_name] + org_names).upper()
        chain = sorted({name for rx, name in CHAIN_RES if rx.search(blob)})
        bill_blob = " | ".join(bill_names).upper()
        chain_bill = sorted({name for rx, name in CHAIN_RES if rx.search(bill_blob)} - set(chain))
        hosp = [g for g in bill_names if HOSPITAL_RE.search(g.upper())]
        hosp_site = bool(HOSPITAL_RE.search(site_name.upper())) and not chain

        flags = set()
        nk = num_word_key(s["street"], s["zip"])
        if nk and nk in listed[0]:
            flags |= listed[0][nk]
        for nm in [site_name] + [o["name"] for o in orgs]:
            flags |= name_flags(nm.replace(" (billing group)", ""), listed, state)
        total = sum(s["svc"].values())
        out.append({
            "area": area_for(state, county),
            "county": county,
            "site_name": site_name,
            "nppes_orgs_at_address": "; ".join(org_names),
            "medicare_billing_groups": "; ".join(bill_names[:6]),
            "address": title_case(s["street"]),
            "city": title_case(s["city"]),
            "zip": s["zip"],
            "total_services": total,
            **{f"svc_{g}": s["svc"].get(g, 0) for g in CODE_GROUPS},
            "top_codes": ", ".join(f"{c}:{n}" for c, n in s["codes"].most_common(4)),
            "n_doctors": len(s["docs"]),
            "doctors": "; ".join(f"{n} ({t})" for n, t in sorted(s["docs"].values())),
            "specialties": "; ".join(sorted({t for _, t in s["docs"].values()})),
            "chain_flag": ("tier C candidate: " + ", ".join(chain)) if chain else "",
            "chain_via_billing": ("doctor(s) also bill via " + ", ".join(chain_bill)) if chain_bill else "",
            "hospital_flag": ("hospital/academic address (likely not an OBL)" if hosp_site else "")
                             + (("; " if hosp_site else "") + "doctor(s) also bill via: " + "; ".join(hosp[:3]) if hosp else ""),
            "already_listed": "; ".join(sorted(flags)),
            "data_year": YEAR,
        })
    out.sort(key=lambda r: (-r["total_services"]))

    # --- facility doctors (ASC follow-up)
    fac = {}
    for r in facility:
        d = fac.setdefault(r["Rndrng_NPI"], {
            "doctor": doc_name(r), "specialty": r["Rndrng_Prvdr_Type"],
            "address": title_case(r["Rndrng_Prvdr_St1"]), "city": title_case(r["Rndrng_Prvdr_City"]),
            "zip": r["Rndrng_Prvdr_Zip5"], "svc": Counter()})
        d["svc"][CODE_TO_GROUP[r["HCPCS_Cd"]]] += int(float(r["Tot_Srvcs"] or 0))
    office_npis = {r["Rndrng_NPI"] for r in office}
    fac_rows = []
    for npi, d in fac.items():
        county = zc.get((state, d["zip"]), "")
        fac_rows.append({
            "area": area_for(state, county), "county": county, "npi": npi,
            "doctor": d["doctor"], "specialty": d["specialty"],
            "practice_address": d["address"], "city": d["city"], "zip": d["zip"],
            "facility_services": sum(d["svc"].values()),
            **{f"svc_{g}": d["svc"].get(g, 0) for g in CODE_GROUPS},
            "also_bills_office": "yes" if npi in office_npis else "",
            "medicare_billing_groups": "; ".join(groups.get(npi, [])[:6]),
            "data_year": YEAR})
    fac_rows.sort(key=lambda r: -r["facility_services"])
    grp_rows = build_groups(state, office, raw_re, zc, listed, doc_name, do_nppes)
    return out, fac_rows, grp_rows


def build_groups(state, office, raw_re, zc, listed, doc_name, do_nppes):
    """Office volume by Medicare billing group (reassignment), in-state groups only.

    A doctor's office services are split evenly across their in-state non-hospital
    groups (all in-state groups if every one is a hospital/academic group).
    This catches doctors whose registered address is not where they operate
    (e.g. hospital addresses for doctors who also work in an office lab).
    """
    doc = {}
    for r in office:
        d = doc.setdefault(r["Rndrng_NPI"], {"name": doc_name(r), "spec": r["Rndrng_Prvdr_Type"],
                                             "svc": Counter(), "addr": set()})
        d["svc"][CODE_TO_GROUP[r["HCPCS_Cd"]]] += int(float(r["Tot_Srvcs"] or 0))
        d["addr"].add(f'{title_case(r["Rndrng_Prvdr_St1"])}, {r["Rndrng_Prvdr_Zip5"]}')
    G = {}
    for npi, d in doc.items():
        recs = [x for x in raw_re.get(npi, []) if x.get("Group State Code") == state]
        uniq = {}
        for x in recs:
            uniq[x["Group PAC ID"]] = x
        nonhosp = [x for x in uniq.values() if not HOSPITAL_RE.search(x["Group Legal Business Name"].upper())]
        use = nonhosp or list(uniq.values())
        if not use:
            continue
        share = 1.0 / len(use)
        for x in use:
            g = G.setdefault(x["Group PAC ID"], {
                "name": title_case(x["Group Legal Business Name"]),
                "size": x.get("Group Reassignments and Physician Assistants", ""),
                "alloc": Counter(), "full": 0, "docs": [], "addrs": set()})
            for k, v in d["svc"].items():
                g["alloc"][k] += v * share
            g["full"] += sum(d["svc"].values())
            g["docs"].append(f'{d["name"]} ({d["spec"]}, {sum(d["svc"].values())}'
                             + (f', shared with {len(use) - 1} other group(s)' if len(use) > 1 else "") + ")")
            g["addrs"] |= d["addr"]
    items = list(G.items())
    locs = {}
    if do_nppes:
        with cf.ThreadPoolExecutor(6) as ex:
            for (pac, g), res in zip(items, ex.map(lambda it: nppes_org_by_name(it[1]["name"], state), items)):
                target = norm_name(g["name"])
                best = None
                for rec in res:
                    if norm_name(rec.get("basic", {}).get("organization_name", "")) == target:
                        best = rec
                        break
                locs[pac] = best
    rows = []
    for pac, g in items:
        rec = locs.get(pac)
        loc = location_of(rec) if rec else {}
        z = (loc.get("postal_code") or "")[:5]
        county = zc.get((state, z), "") if z else ""
        if not county:  # fall back to the busiest member address
            z2 = sorted(g["addrs"])[0].rsplit(", ", 1)[1] if g["addrs"] else ""
            county = zc.get((state, z2), "")
        blob = g["name"].upper()
        chain = sorted({name for rx, name in CHAIN_RES if rx.search(blob)})
        flags = set()
        if loc:
            k = num_word_key(loc.get("address_1", ""), z)
            if k and k in listed[0]:
                flags |= listed[0][k]
        flags |= name_flags(g["name"], listed, state)
        alloc_total = round(sum(g["alloc"].values()))
        rows.append({
            "area": area_for(state, county), "county": county,
            "billing_group": g["name"], "group_pac_id": pac,
            "group_npi": rec.get("number", "") if rec else "",
            "nppes_address": title_case(loc.get("address_1", "")) if loc else "",
            "city": title_case(loc.get("city", "")) if loc else "",
            "zip": z,
            "allocated_office_services": alloc_total,
            **{f"svc_{k}": round(g["alloc"].get(k, 0)) for k in CODE_GROUPS},
            "members_office_services_unsplit": g["full"],
            "n_doctors_with_office_volume": len(g["docs"]),
            "group_size_medicare": g["size"],
            "doctors": "; ".join(sorted(g["docs"])),
            "doctor_registered_addresses": "; ".join(sorted(g["addrs"])[:6]),
            "chain_flag": ("tier C candidate: " + ", ".join(chain)) if chain else "",
            "hospital_flag": "hospital/academic group" if HOSPITAL_RE.search(blob) else "",
            "already_listed": "; ".join(sorted(flags)),
            "data_year": YEAR,
        })
    rows.sort(key=lambda r: -r["allocated_office_services"])
    return rows


def write_csv(path, rows):
    if not rows:
        return
    with open(path, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)


def summary(state, rows, top_unassigned=8):
    by = defaultdict(lambda: [0, 0, Counter()])
    for r in rows:
        a = by[r["area"]]
        a[0] += 1
        a[1] += r["total_services"]
        for g in CODE_GROUPS:
            a[2][g] += r[f"svc_{g}"]
    lines = [f"### {state}", "",
             "| Area | Office sites | Office services | PAD | C-codes | Vein | Dialysis | Embo | Top site |",
             "|---|---:|---:|---:|---:|---:|---:|---:|---|"]
    top = {}
    for r in rows:
        top.setdefault(r["area"], r)
    assigned = sorted([a for a in by if not a.startswith("unassigned")], key=lambda a: -by[a][1])
    unassigned = sorted([a for a in by if a.startswith("unassigned")], key=lambda a: -by[a][1])
    for a in assigned + unassigned:
        n, t, g = by[a]
        tp = top[a]
        lines.append(f"| {a} | {n} | {t:,} | {g['pad']:,} | {g['lith_ath_c']:,} | {g['vein']:,} | "
                     f"{g['dialysis']:,} | {g['embo']:,} | {tp['site_name']} ({tp['city']}, {tp['total_services']:,}) |")
    return "\n".join(lines), [(a, by[a][0], by[a][1]) for a in unassigned]


YEAR = None


def main():
    global YEAR
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--states", nargs="+", default=["NY", "NJ", "PA", "CT", "FL"])
    ap.add_argument("--year", type=int, default=None, help="data year (default: latest)")
    ap.add_argument("--no-nppes", action="store_true", help="skip NPPES name lookups")
    ap.add_argument("--summary", action="store_true", help="print README tables")
    a = ap.parse_args()

    ids = puf_dataset_ids()
    YEAR = a.year or max(ids)
    if YEAR not in ids:
        sys.exit(f"Year {YEAR} not in catalog; available: {sorted(ids)}")
    ds_id = ids[YEAR][0]
    print(f"PUF {YEAR}: dataset {ds_id}", file=sys.stderr)
    rows = pull_all(ds_id, a.states)
    print(f"{len(rows)} rows pulled", file=sys.stderr)
    zc = load_zip_county()
    re_id = reassign_dataset_id()
    listed = listed_index()
    os.makedirs(OUT_DIR, exist_ok=True)
    tables = []
    for st in a.states:
        sites, fac, grp = build_state(st, rows, zc, re_id, not a.no_nppes, listed)
        write_csv(os.path.join(OUT_DIR, f"{st}.csv"), sites)
        write_csv(os.path.join(OUT_DIR, f"{st}_groups.csv"), grp)
        write_csv(os.path.join(OUT_DIR, f"{st}_facility.csv"), fac)
        print(f"{st}: {len(sites)} office sites, {len(grp)} billing groups, "
              f"{len(fac)} facility doctors", file=sys.stderr)
        tables.append(summary(st, sites))
    if a.summary:
        for t, _ in tables:
            print(t + "\n")


if __name__ == "__main__":
    main()
