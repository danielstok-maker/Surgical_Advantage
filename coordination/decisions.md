# Decisions

Kept by the **main chat**. Newest first.

## 2026-12-11
- **IAC dropped as a source**: its locator says the list may not be used for marketing (NY found this). New research rule 0: respect each directory's terms of use. Earlier areas that cite IAC keep those citations as historical, but no new prospecting from it.
- **Pain-only practices** (NY question on New York Pain Consultants): left off. They are outside our device categories; a pain group's ASC that also does other specialties can go in as tier B.
- Merged FL Orlando (36: A 13, B 11, C 12), FL's Miami-Dade & Broward re-check (now 26: A 9, B 8, C 9; every row checked against AHCA + NPI) and NY Westchester (25: A 8, B 9, C 8). **FL complete: 5 areas, 161 prospects.** Board: 20 / 21 original areas, 598 prospects.
- Chain corrections from the re-checks: Surgery Center at Doral is SCA (not Surgery Partners); Coral Gables SC is USPI (NSCH manager); Miami Surgical Suites is USPI-owned (B→C); WESTMED is Summit Health/VillageMD (not Optum); Scarsdale Medical Group is White Plains Hospital/Montefiore.
- FL confirms AHCA places NSCH under USPI in three areas, which matches the correction above.
- **NSCH correction.** Earlier today I filed National Surgery Center Holdings under Surgery Partners. Jacksonville again shows NSCH as owner of record on centers USPI manages, which points to USPI. The parent isn't confirmed either way, so: **keep NSCH-licensed centers under USPI**, with "NSCH: parent to confirm" in notes. FL does not need to move any rows.
- Merged FL Jacksonville (38: A 13, B 13, C 12; all 42 licensed ASCs in Duval/St. Johns/Clay/Nassau reviewed) and CT's verification pass (Starling now C; AAAHC confirms 36 CT ASCs and turned up no misses; Hartford now A 2, B 6, C 14). Board: 18 / 21 original areas, 538 prospects.
- Cardiology MSO platforms: Cardiovascular Logistics and CVA USA are now in 3 areas each (FL + PA/NJ). Practices stay tier A with the platform in `chain`.
- **User approved 7 more areas** (21 → 28): PA Harrisburg/Lancaster/York (`harrisburg-lancaster-york`), Scranton/Wilkes-Barre (`scranton-wilkes-barre`), Erie (`erie`); CT Middlesex (`middlesex`), New London (`new-london`), Litchfield (`litchfield`), Tolland/Windham (`tolland-windham`). The PA and CT chats add the rows to their STATE.md and run them in continuous mode. Thin areas are fine: fewer than 25, no padding.
- **Starling, follow-up** (CT asked again: Starling says it's still physician-owned): stays **tier C**. VillageMD *acquired* Starling in 2023; an acquisition is ownership, unlike an MSO "partner practice" (The Heart House / CVAUSA, now tier A with "verify").
- Renal Focus ASC is an Azura brand (NY found it through NPI records); its Long Island row moved to C. Fox Vein (Manhattan) is flagged to verify its independence.
- Merged NY Bronx (25: A 7, B 11, C 7), CT Hartford County (22: A 3, B 6, C 13; **CT complete**, 79 total) and PA's McGuckin fix (PA now 86). Board: 17 / 21 areas, 500 prospects.
- **Starling Physicians Access Center** (CT question): VillageMD owns it, so under the ownership rule it is **tier C**, with VillageMD in `chain`.
- AmSurg reported as owned by Ascension since 2026 (CT chat); recorded with "verify".
- (PA and CT extra areas: approved by the user, see above.)
- **Merged 10 more areas** (NY Manhattan, Long Island; NJ North, South; PA Pittsburgh, Lehigh Valley; CT Fairfield, New Haven; FL Tampa Bay, Palm Beach). Board: 15 / 21 areas, 455 prospects. NJ and PA are complete.
- **Ownership rule, generalized** (CT question on Vascular Care CT / Mangrove MSO; CT question on ReFocus's 40% of a Waterbury eye ASC; FL CVAUSA/Cardiovascular Logistics cases): a practice or ASC that physicians still own keeps its tier (A or B) even with an MSO, PE platform partner or minority investor. Record the partner in `chain` and log it in `chains.md` §3, since purchasing may sit with the platform and it is worth its own pitch. It is tier C only when the chain, hospital, PE platform or management company **owns** the facility (majority or outright). So Vascular Care CT stays A; the Waterbury eye ASC stays B. NJ to re-check The Heart House (CVAUSA) under this rule.
- ~~National Surgery Center Holdings is a Surgery Partners subsidiary~~ **Corrected later the same day:** see the NSCH entry above.
- `chains.md` rebuilt into five groups (vein/vascular chains, independent multi-site groups, MSO/PE platforms, ASC operators, health systems). Top corporate pitches: **USA Clinics Group** (14 areas, 5 states) and **Azura** (11 areas, 5 states), then SCA Health/Optum, CVR, Metro Vein, VIP Medical Group, USPI.
- `tools/status_board.py` rebuilds the STATUS.md board and spreadsheet index from the state files; `/sync-main` runs it.
- Known source gaps: QuadA and IAC locators need an in-page search (use Playwright); permission prompts blocked some locator calls in the PA chat; healthapps.nj.gov search returned 404; PA DOH licensure still unchecked; Joint Commission refuses automated requests.
- **Independent multi-site physician groups across states** (PA question on Dr. McGuckin's Vascular Access Centers, ~21 sites): treated like American Endovascular. **Tier A, listed once in the HQ area** (PA: Philadelphia); sites in other areas or states are noted in that row and in `chains.md`, not listed again (NJ's Eatontown/Trenton/West Orange rows and PA's Cranberry row become notes). If a PE or corporate owner turns up, it moves to tier C.
- Directory sites that render with JavaScript (QuadA, AAAHC, Care Compare) can be read with the pre-installed Playwright Chromium; Care Compare's ASC data is also on data.cms.gov. Joint Commission refuses automated requests (403). Added apps.health.pa.gov (PA licensure) to the environment.
- Merged PA Philadelphia & suburbs: 31 (A 12, B 11, C 8). PA licensure not yet checked. Azura now in 4 areas across 3 states.
- Merged NJ Central Jersey: 32 prospects (A 10, B 13, C 9), checked against NPI and the CMS Provider of Services file. Hospital JV ASCs (RWJBarnabas, Virtua, Hackensack Meridian, Atlantic, Hunterdon) are tier C, grouped one row per system. CVR and USPI now span two states.
- Added ASC/OBL listing sources (user's ask): QuadA, AAAHC, Joint Commission, IAC, Medicare Care Compare, and NJ/PA/CT licensing sites, allowed in the `Surgical_Advantage` environment and listed in `playbook/research-rules.md`.
- **Continuous mode (user's ask).** Every state chat works through all its areas without stopping: finish an area, commit and push, tell the main chat, start the next. The main chat merges each area as it lands. State chats run on one branch each: `claude/state-<st>` (lowercase).
- **New cloud environment `Surgical_Advantage`** (personal) for this repo. On top of package registries it allows the NPI registry (npiregistry.cms.hhs.gov), CMS data (data.cms.gov), NYS DOH profiles (profiles.health.ny.gov) and Florida's facility lookup (floridahealthfinder.gov and its redirect hosts). health.ny.gov refuses automated requests itself. NJ, PA and CT state registry sites are not allowed yet; those states use NPI/CMS plus search.
- The first NY and FL chats (Queens, Miami-Dade & Broward) ran on the Default environment and are retired. New state chats for all five states run on `Surgical_Advantage`.
- Merged FL Miami-Dade & Broward: 27 prospects (A 9, B 10, C 8), list only. Phones and addresses came from search snippets (AHCA, NPI and CMS were unreachable), so verify before use. Hospital-owned ASCs were left out rather than listed as tier C.
- USA Clinics Group and Azura now appear in 3 areas across NY and FL: the strongest corporate pitches so far.
- Open (for the user): allow the state and federal registries (NYS DOH profiles.health.ny.gov / health.ny.gov, floridahealthfinder.gov, npiregistry.cms.hhs.gov, data.cms.gov) in the cloud environment so helpers can verify against primary sources. Both state chats hit this.
- **Tiering of management-company-partnered ASCs** (question from NY Queens): an ASC that physicians own but a management company (e.g. Frontier Healthcare) partners with stays **tier B**: the physician owners usually decide on purchasing. Put the management company in `chain` and log it in `chains.md`, since one pitch to it can cover several centers. Tier C stays for ASCs that a chain, hospital or management company **owns**. Added to `playbook/targets.md`.
- Merged NY Queens: 20 prospects (A 6, B 9, C 5), list only. Thin on independent OBLs; most vascular/IR in Queens is hospital-based.
- USA Clinics Group, Metro Vein, VIP Medical Group (Vein Treatment Clinic) and Azura now appear in 2 areas (Brooklyn, Queens): candidates for one corporate pitch each.
- **Email drafts paused.** Areas produce prospect lists only (spreadsheet Prospects tab + facility list). `email_subject`/`email_body` are now optional in `prospects.json`; drafts can be added later and the files rebuilt. Brooklyn keeps its existing drafts.
- Every finished area's spreadsheet lives on `main` and is listed in the "Spreadsheets on `main`" table in `STATUS.md`; `/sync-main` checks this on each merge.
- Started next: NY Queens (NY state chat) and FL Miami-Dade & Broward (FL state chat), in parallel.
- Set up the workflow: one main chat that coordinates, one chat per state (NY, NJ, PA, CT, FL), `area-prospector` helpers launched by state chats only when an area is next.
- Areas: NY: Brooklyn, Queens, Manhattan, Bronx, Staten Island, Long Island, Westchester. NJ: North, Central, South. PA: Philadelphia & suburbs, Pittsburgh, Lehigh Valley. CT: Fairfield, New Haven, Hartford counties. FL: Miami-Dade & Broward, Palm Beach, Tampa Bay, Orlando, Jacksonville.
- Every area uses the Brooklyn targets: ~25 facilities, tiers A/B/C, one custom unsent email each (`playbook/targets.md`).
- Brooklyn work moved from the "basement room planning" branch to `states/NY/brooklyn/`. `main` is the home branch.

## 2026-12-10
- Brooklyn search done: 25 prospects (A 8, B 12, C 5), all drafts, nothing sent.
