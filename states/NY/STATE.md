# New York (NY)

Owned by the **NY state chat**. Only that chat edits this folder (helpers write their own area folders inside it).

## Areas

| Area | Folder | Status | Notes |
|---|---|---|---|
| Brooklyn | `brooklyn` | Done | 25 prospects (A 8, B 12, C 5). Searched 2026-12-10. #8 Vascular Institute of NY may be closed. Chains already logged in coordination/chains.md. |
| Queens | `queens` | Done | 20 prospects (A 6, B 9, C 5), list only, no drafts. Searched 2026-12-11. Thin on independent OBLs (most vascular/IR is hospital-based). Top leads: Medex DTC (Forest Hills), Heart Vein NYC (Flushing), NY Heart & Vascular Care (Ozone Park). Status uncertain: #3 Flushing Vascular Center, #12 Queens Surgical Center. |
| Manhattan | `manhattan` | Done | 37 prospects (A 12, B 14, C 11), list only. Searched 2026-12-11. ~30 Medicare ASCs; hospital JV ASCs share tier-C rows. NPIs and CMS numbers in sources. Tier A thin (most PAD/IR is hospital-based; #7–#9 have no office lab confirmed). Top leads: OMNY Medical Group (may link to Alpha ASC, Fox Vein, Dr. Sartawi's Empire Vascular — verify, pitch once), Gotham Vascular Surgery (Dr. Pamoukian, office-based suite), Fox Vein & Vascular, The Vein Treatment Center (Dr. Navarro), Vein & Knee Pain Vascular Group (Dr. Salem). B: Gramercy Surgery Center (Flushing site noted), Fifth Avenue Surgery Center, West Side GI (Frontier). Uncertain: MetroVascular LLC, Elite Veins NY, Manhattan Surgery Center, Harlem Cardiology. |
| Bronx | `bronx` | Searching |  |
| Staten Island | `staten-island` | Not started |  |
| Long Island (Nassau & Suffolk) | `long-island` | Done | 34 prospects (A 12, B 14, C 8), list only. Searched 2026-12-11. Over 25 because LI has ~30 Medicare ASCs; hospital/Optum JV ASCs grouped into 4 tier-C rows. NPIs in sources. Top leads: Suffolk Vascular Associates (Dr. Pollina, 3 QuadA sites), LI Heart & Vascular Specialists (Westbury), Renal Focus ASC (Plainview; may be Azura-linked, verify), Vascular Surgery Associates of Suffolk (Patchogue). Uncertain: LI Vein Care & Surgery (Garden City), Medford Dialysis Access. |
| Westchester | `westchester` | Searching |  |

Status values: Not started · Searching · Done · Verifying (calls under way) · Paused.
To add an area: add a row here, then `/area-search NY <folder>`.

Order (continuous mode): Manhattan, Long Island, Bronx, Westchester, Staten Island.

## Where to look
NYS DOH facility listings (profiles.health.ny.gov), NPI registry, CMS ASC list.

## State notes
_Anything specific to New York: towns to include or skip, local chains, what's working._
- Multi-site practices go in the area of their main office. Queens offices of practices pitched in Brooklyn were left off the Queens list: American Endovascular / Queens Endovascular (30-30 Northern Blvd Ste 501, LIC; one listing says closed), Astra Vein (30-71 Steinway St, Astoria), Premier Vascular NY (37-12 92nd St, Jackson Heights), Chinatown Cardiology (42-35 Main St Ste 3M, Flushing; peripheral lab there unconfirmed).
- For Manhattan: Heart Vein NYC (727 6th Ave) is already on the Queens list, so don't list it again. Gramercy Surgery Center (main site 380 2nd Ave; Queens site 59-25 Kissena Blvd, Flushing) was left out of Queens so Manhattan can list it once. Vein & Knee Pain Vascular Group (Dr. Amir Salem) is mostly listed in Manhattan.
- Park Slope Vein & Vascular (Dr. Anjan Rau, Brooklyn-based) is not on the Brooklyn list. It could be added to Brooklyn later.
- Empire Vascular / Integravascular (Dr. Rami Sartawi; Cedarhurst/Woodmere + 635 Madison Ave) and Pear Vascular Care (Dr. Vicken Pamoukian; Bellmore NPI, 212 phone) were left off Long Island for Manhattan. Zarcone Vein & Aesthetics is on Long Island; it also has a Staten Island office, so don't list it again there. LI Heart & Vascular Specialists (Westbury) has Queens offices (Richmond Hill, Ridgewood) not on the Queens list.
- Manhattan HQ practices with Bronx/Brooklyn/LI sites (listed once, in Manhattan): Fox Vein & Vascular (Bronx, Brooklyn), OMNY Medical Group (Bronx, Washington Heights), Empire Vascular/Integravascular (Dr. Sartawi; Cedarhurst, Woodmere, 2361 Nostrand Ave Brooklyn, Bronx), Gotham Vascular / Pear Vascular Care (Dr. Pamoukian; Hicksville, Bellmore).
- Brooklyn note: American Endovascular's Harlem site (NY Endovascular Center, 505 E 116th St) is a 2-OR Medicare-certified ASC; add that to the Brooklyn entry if Brooklyn is redone. SoHo Ambulatory Surgery Center (168 Centre St) is run by Flushing Endoscopy Center LLC (Queens list).
- Network blocks profiles.health.ny.gov, opengovny.com and health.ny.gov, so state-record details came from search snippets. A verify pass with those sites allowed would confirm ASC statuses.

## Handoff to main
_Items for the main chat: new chains (name + parent company + areas), questions, decisions needed. The main chat clears them after `/sync-main`._

> Handled by main on 2026-12-11: everything below, through Manhattan and Long Island (chains in `coordination/chains.md`, answers in `coordination/decisions.md`). Add new items below this line.

**From Queens (2026-12-11)**: Handled by main on 2026-12-11 (chains updated; Frontier centers stay tier B, see decisions.md).
- Brooklyn chains that also have Queens sites (please add "NY: Queens" to Areas seen):
  - USA Clinics Group: 5 Queens sites (Astoria, Forest Hills, Elmhurst/Jackson Heights, Jamaica, Ridgewood).
  - Metro Vein Centers: Forest Hills (68-60 Austin St), plus Astoria (verify).
  - Vein Treatment Clinic: Astoria (23-25 31st St). The Astoria site names **VIP Medical Group** as its parent; please add that to the chain row.
  - Azura Vascular Care / American Access Care: Queens Village (206-06 Hillside Ave; a second address conflicts).
  - Center for Vein Restoration: no Queens site found.
- Brooklyn independents with Queens offices (not chains, but they cover both boroughs): American Endovascular (LIC), Astra Vein (Astoria), Premier Vascular NY (Jackson Heights), Chinatown Cardiology (Flushing). These were left off the Queens list.
- New chain: **Frontier Healthcare** (NY ASC management company). It co-founded 3 physician-owned Queens GI ASCs: Flushing Endoscopy Center, Queens Endoscopy ASC (Fresh Meadows) and Queens Boulevard Endoscopy Center (Rego Park).
  - **Question:** these are listed as tier B (physician-owned). Should management-company-partnered ASCs be tier C per `playbook/targets.md`?
- New chain: **Mount Sinai Health System / New York Eye and Ear Infirmary**: North Queens Surgical Center, Bayside (tier C).
- Gramercy Surgery Center (independent multi-site ASC, Manhattan HQ) has a Flushing site; it's left for the Manhattan search.

**From Long Island (2026-12-11)**:
- Chains already logged, with LI sites (please add "NY: Long Island"):
  - USA Clinics Group: Bethpage, Valley Stream, Stony Brook (may be "coming soon"), possibly Hewlett.
  - Metro Vein Centers: Floral Park, Melville, Port Jefferson Station, Merrick, Hauppauge.
  - VIP Medical Group / Vein Treatment Clinic: Jericho, West Islip, Hampton Bays.
  - Azura / American Access Care: Great Neck (also listed as "AAA Vascular Care") and Hauppauge.
  - Center for Vein Restoration: no LI site found.
- New chains (tier C):
  - **Northwell Health JV ASCs**: Melville, Bay Shore, Garden City SurgiCenter, Syosset SurgiCenter (verify), Endoscopy Center of LI, Digestive Health Center of Huntington.
  - **Regent Surgical Health + Catholic Health**: East Hills Surgery Center, PrecisionCare Surgery Center.
  - **Optum (UnitedHealth; formerly ProHEALTH)**: ProHEALTH ASC (Lake Success), Day-OP (Woodbury).
- New management partners of tier-B ASCs: **Pinnacle III** (Port Jefferson Surgery Center; ~70% surgeons, ~25% Mather/Northwell), **Physicians Endoscopy / PE GI Solutions** (Great South Bay Endoscopy), **SightMD** (Long Island ASC, Brentwood; ownership to verify).
- Possible link: Renal Focus ASC (Plainview) director Yevgeny Savransky may be Azura's "Gene Savransky"; if so it moves to tier C.
- Access note: chain websites and the IAC locator were unreachable from the helper; profiles.health.ny.gov returned error pages.

**From Manhattan (2026-12-11)**:
- Chains already logged, with Manhattan sites (please add "NY: Manhattan"): USA Clinics Group (~7 sites), Metro Vein Centers (Midtown, SoHo), VIP Medical Group / Vein Treatment Clinic (290 Madison Ave, 156 William St; look like flagships), Azura / American Access Care (35 E 110th St), Surgery Partners (Gramercy Park Digestive Disease Center — first NY site), Frontier Healthcare (West Side GI, tier B), Mount Sinai (new brands: East Side Endoscopy [Beth Israel JV], Carnegie Hill & Upper West Side Endoscopy [Mount Sinai Ventures], Derfner ASC, Peakpoint Midtown West & Flatiron).
- New chains / partners:
  - **Merritt Healthcare** (Ridgefield, CT): runs Peakpoint centers with Mount Sinai, incl. Peakpoint Central Nassau (Long Island; not on the LI list).
  - **Physicians Endoscopy / PE GI Solutions**: also at East Side Endoscopy (maybe Carnegie Hill) — same company as LI's Great South Bay Endoscopy.
  - **Northwell Health**: Greenwich Village ASC; possible stake in SurgiCare of Manhattan (tier B, verify).
  - **Hospital for Special Surgery (HSS)**: 2 Manhattan ASCs, plus East Meadow (LI) and Mahwah, NJ — cross-state.
  - **Covenant Physician Partners**: Kips Bay Endoscopy (tier B, verify).
  - **Summit Health / Gotham Gastroenterology**: Manhattan Endoscopy Center & Liberty Endoscopy (tier B, verify).
- Access note: intersocietal.org and aaahc.org didn't resolve from the helper; Joint Commission returned 403.
