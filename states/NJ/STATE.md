# New Jersey (NJ)

Owned by the **NJ state chat**. Only that chat edits this folder (helpers write their own area folders inside it).

## Areas

| Area | Folder | Status | Notes |
|---|---|---|---|
| North Jersey (Bergen, Essex, Hudson, Passaic, Morris, Union) | `north-jersey` | Done | 40 prospects (A 17, B 11, C 12) after the gap-pass follow-ups 2026-12-14 (Alliance Orthopedics → C referral source; Advanced Vascular Associates → C, now Atlantic Vascular); 35 before the Medicare gap pass. List only. NPI + CMS ASC file checked; NJ DOH ASC list cited (IAC citations removed 2026-12-11). Top A: Cardiovascular Care Group / Vein Institute of NJ (Westfield + 5 sites), Advanced Medical Group / Omni Medical (North Bergen, in-office lab), Valley Interventional Associates (Oakland, OBL), Chuback Vein Center (Paramus). |
| Central Jersey (Middlesex, Monmouth, Somerset, Mercer, Ocean) | `central-jersey` | Done | 65 prospects (A 17, B 32, C 16) after the gap-pass follow-ups 2026-12-14 (Northeast Kidney Care → C referral source); Medicare gap pass added 5 A incl. 2 Hunterdon edge rows, +2 C (UVVC, Northeast Kidney Care); 58 before, list only, after a directory cross-check (Care Compare/CMS, NJ DOH ASC list, NPI; AAAHC citations later removed). NPI + CMS POS checked. Top A: Vein Treatment Access Care (N. Brunswick), Jersey Shore Surgery & Vein (Toms River), Vascular & Vein Center of NJ (Eatontown), Cardiac & Vascular Interventions of NJ (New Brunswick), Redefine Vascular (Edison/Princeton). |
| South Jersey (Camden, Burlington, Gloucester, Atlantic, Cape May) | `south-jersey` | Done | 30 prospects (A 9, B 12, C 9), list only (Medicare gap pass 2026-12-14: no new rows, notes only). NPI + CMS POS checked. Top A: Pulse Vascular (Vineland IR lab, ~12 SJ offices + Kearny/Long Branch/Freehold), Vein & Vascular Institute (Voorhees), Shore Vascular & Vein (Somers Point), Atlantic Medical Imaging Vascular Institute (Galloway), Advanced Cardiology & Vein (Mullica Hill). Tier A thin: most vascular surgeons are with Cooper/Virtua/Inspira/Jefferson/Penn. |

Status values: Not started · Searching · Done · Verifying (calls under way) · Paused.
To add an area: add a row here, then `/area-search NJ <folder>`.

All three areas done, and the Central Jersey directory cross-check and the ownership-ties pass are done too (2026-12-11). NJ total 123 (A 35, B 55, C 33). **After the Medicare gap pass (2026-12-14): 135 (A 46, B 55, C 34). After the gap-pass follow-ups (same day): 135 (A 43, B 55, C 37).** Next step: phone verification of ownership flags (state chat can't call; for the user/team).

## Where to look
NJ DOH licensed facility search (nj.gov/health), NPI registry, CMS ASC list. NJ has many ASCs: expect plenty of tier B.

## State notes
_Anything specific to New Jersey: towns to include or skip, local chains, what's working._
- CMS Provider of Services file (data.cms.gov) works well for ASC certification status and OR counts; several NJ ASCs show ended certification and were left out.
- Hospital JV ASCs are common (RWJBarnabas, Virtua, Hackensack Meridian, Atlantic, Hunterdon): tier C, grouped one row per system.
- Central Jersey has few true OBLs; many tier A are vein/IR practices whose in-office lab needs a phone check.
- North Jersey: the QuadA locator needs an in-site search call the helper couldn't run; healthapps.nj.gov search returned 404. Status uncertain (old NPIs): North Jersey Vascular Center, Vascular Epicenter, North Jersey Vein Laser Center. Ownership to confirm: Morris County Surgical Center and Gastro-Surgi Center (on Virtua's locations page), Bergen Gastroenterology (phone matches USPI-linked center).
- Placement: CCG lists once under North Jersey (also has a Shrewsbury office); NJ Vein Specialists' Edison site is in its North Jersey row; Vascular & Interventional Specialists (Fort Lee office) stays under Central Jersey.
- South Jersey: practice websites (pulsevascular.com, virtua.org) blocked here, so ownership is from snippets/NPI (marked verify); QuadA/AAAHC not searched by ZIP. Doubtful: Surgicenter of Vineland (NPI contact is "VP ASC Operations", may be management-company owned → C); Advanced Surgical Institute (Virtua; one listing says closed); North American Vein & Artery, Vein Expert of SJ, Dr. Sabnis STATUS UNCERTAIN. Phone conflicts: Pulse Vascular ((631) vs (856)), Vein & Vascular Institute, Salem ASC. Ocean County shore towns left to Central Jersey; Redefine Healthcare's SJ offices covered by its Central Jersey row.
- Central Jersey doubtful: ParkMed / Vascular & Interventional Specialists (Old Bridge) STATUS UNCERTAIN; Dr. Khan (Eatontown) also in HMH/Atlantic directories, confirm independence; phone conflicts recorded for Premier Vein, CVI-NJ, Cardio Medical & Vein.

## Handoff to main
_Items for the main chat: new chains (name + parent company + areas), questions, decisions needed. The main chat clears them after `/sync-main`._

> Handled by main on 2026-12-11: everything below, through the ownership-ties pass (chains in `coordination/chains.md`, answers in `coordination/decisions.md`). Add new items below this line.

**Central Jersey (done 2026-12-11)**: Handled by main on 2026-12-11 (chains logged).
- Logged chains, NJ sites found: USA Clinics Group (Monroe, Toms River, Tinton Falls); CVR (Hamilton, Freehold, Howell, East Brunswick); Metro Vein (Marlboro, Princeton); VIP Medical Group / Vein Treatment Clinic (Princeton, Iselin); Azura (likely: Piscataway Endovascular Center, via NPI official only); USPI (Central Jersey SC Eatontown, Toms River SC, Shrewsbury SC, Northern Monmouth Regional Manalapan; ~7 more likely, verify).
- Vascular Access Centers (HQ Philadelphia; Dr. James McGuckin): NJ sites Eatontown, Trenton, West Orange, South Orange, Mays Landing. Per main-chat decision it is listed once as tier A under PA Philadelphia; NJ sites are area notes, not rows (rows removed 2026-12-11).
- **New: RWJBarnabas Health ASCs** (Advanced Endoscopy & Surgical Center Eatontown, NJ Surgery Center Mercerville, Central Jersey ASC Hillsborough, Toms River West ASC, RWJ Endosurgical East Brunswick; ~8 GI centers likely). Hospital-owned/JV, tier C.
- **New: Virtua Health JV ASCs** (CAMIS Eatontown, Surgicare of Central Jersey; Virtua says 40+ ASC partners). Tier C.
- **New: Hunterdon Health + Atlantic Health JV** (Bridgewater Ambulatory Surgery Center). Tier C.
- Watch: Allied Digestive Health (West Long Branch GI group, PE-backed by Assured Healthcare Partners); possible ties to Monmouth/Ocean endoscopy centers, unconfirmed, not listed.

**North Jersey (done 2026-12-11)**
- Logged chains, NJ sites found: USA Clinics Group (Orange, Union City, Passaic, maybe Paramus); CVR (Hackensack, North Bergen, Kearny, Woodland Park, Morristown, Union); VIP / Vein Treatment Clinic (Clifton, Wayne, Paramus, West Orange, Woodland Park, Morristown; NJ Vein & Cosmetic Surgery Center West Orange likely theirs); Metro Vein (Florham Park, Wayne); Azura (Woodland Park, Union).
- **AmSurg** (logged): manages 12+ North Jersey ASCs, many co-branded with RWJBarnabas; Florham Park Endoscopy moved from Envision in 2025.
- **USPI + Hackensack Meridian JV**: Endoscopy Center of Bergen County, Hackensack Endoscopy; Metropolitan Surgery Center and Suburban Endoscopy likely (verify).
- **New: PE GI Solutions (now SCA Health)**: Ambulatory Center for Endoscopy (North Bergen), Hudson Bergen Endo-Surgical (with Holy Name), Englewood Cliffs (with Englewood Health), Mountainside (with RWJBarnabas). Tier C.
- **New: Atlantic Health System JV ASCs**: Paramus, Pompton Lakes, Union, Florham Park (also Bridgewater with Hunterdon, in Central). Tier C.
- American Endovascular (logged under Brooklyn) has an NJ site: NJ Endovascular & Amputation Prevention, West Orange (shares a suite with Vascular Access Centers; check who runs it). Not listed separately.
- Also seen: Allied Digestive Health (Gastroenterology Group of Northern NJ is a division), Hudson Regional Health, Summit Health. Hospital-owned centers left out.

**South Jersey (done 2026-12-11)**
- **New: Cardiovascular Associates of America (CVAUSA)**, PE-backed cardiology platform; NJ partner The Heart House (Cardiovascular Associates of the Delaware Valley; Haddon Heights, Elmer), peripheral interventions. Tier C.
- **New hospital JV owners**: AtlantiCare (3 ASCs), Jefferson Health (2 ASCs, ex-Kennedy), Inspira (1, Vineland, verify). Tier C.
- Virtua JV ASCs, SJ: Centennial, Vantage, Advanced Surgical Institute, Surgical Center of South Jersey, Fellowship, Endo Center at Voorhees, Virtua Washington Twp, Burlington County Endoscopy, South Jersey Eye Physicians center, likely Mt Laurel Endoscopy. South Jersey Vascular Surgery Center (Mount Laurel) is likely a **Virtua + Azura JV** (Fresenius Vascular Care registered at the same suite).
- Logged chains, SJ sites: Azura (Cherry Hill ASC), CVR (Northfield), Metro Vein (Mount Laurel), USA Vein Clinics (Marlton).
- Physician groups kept tier B with `chain`: North American Spine & Pain Consultants (Burlington ASC; shares space with North American Vein & Artery), Relievus (Cherry Hill ASC), Wills Eye (Cherry Hill ASC, ownership to verify).
- Pulse Vascular (tier A, Vineland HQ) also has North/Central sites (Kearny, Long Branch, Freehold): listed once, under South Jersey. Its (631) main line hints at outside investors: verify.

**Heart House re-tier (2026-12-11)**
- The Heart House (Haddon Heights, Elmer; South Jersey) moved C→A under the ownership rule: it is a CVAUSA "partner practice", and CVAUSA is a physician MSO backed by Webster Equity Partners, so the practice is presumably still physician-owned. Deal terms aren't public, so ownership is marked "verify". `chain` stays CVAUSA; worth one corporate pitch to CVAUSA as well.
- IAC dropped (rule 0): its citations were removed from North Jersey (CCG, Chuback, Vein Treatment Clinic rows). Each of those still has other sources, so no rows were dropped. Chuback's accreditation is now "verify". South Jersey never cited IAC.

**Vein Specialist Centers (added 2026-12-11, main chat's cross-state item)**
- Added once as tier A under North Jersey: it calls itself a physician-owned vein group. NJ offices are Livingston, Wayne, Paramus and Princeton (also possibly Iselin and Manalapan); NY offices are Great Neck, Syosset, Manhattan and Staten Island. The HQ isn't confirmed: the website is blocked here and there is no group NPI. Placed in North Jersey because most of its NJ offices are there.
- **Ownership flag:** VIP Medical Group (Vein Treatment Clinic) registers the same Wayne suite in NPI, and the two groups' Princeton offices are next door to each other. It may be a VIP sister brand, in which case it is tier C and belongs with the VIP chain row. Verify before pitching. NY chats shouldn't list it.

**Central Jersey directory cross-check (2026-12-11)**
- 32 → 58 rows: added 2 A (Associates in Vascular Care – Limb Salvage Center, Middletown/Freehold; American Heart Center, Neptune), 22 B (Medicare-certified ASCs in all five counties; most need an ownership check), and 3 C. Vascular Access Centers row removed (now a note). Seashore Surgical Institute moved B → C (Virtua JV, verify).
- **New chains:** Prism Vision Group (PE eye-care management company; Freehold Surgical Center / Millennium Eye Care), tier C. SCA Health in Central Jersey: Raritan Valley Surgery Center, listed C; it could be B if physicians hold the majority. AtlantiCare: Little Egg Harbor ASC.
- USPI row grew: Coastal Endoscopy (Barnegat), Same Day SC of Central NJ, ASC of Somerville, Lakewood SC, Surgical Specialists at Princeton. RWJBarnabas row grew: Endoscopy Center of Red Bank plus 7 more confirmed through one NPI official, who also signs for Meadows SC (Rutherford). A management company, possibly AmSurg, may sit behind these; verify. Virtua row grew: Endoscopy Center of Monmouth County, Surgicare of Central Jersey.
- **Question for main: QuadA.** The helper dropped QuadA under rule 0: quada.org/terms-of-use bars "any commercial purpose" and "any robot, spider or other automated device". It deleted the data it had pulled and dropped two tier A leads found only there: Vein Center for Women / Asklepios Surgical Associates (Holmdel, East Brunswick) and Advanced Heart & Vascular of Central Jersey (Colts Neck). Should QuadA be dropped for every state, like IAC? No NJ file cites quada.org; North Jersey only mentions a QuadA accreditation that the NJ DOH list gives.
- Joint Commission's site showed a maintenance page, so TJC status comes from the NJ DOH list.
- Possible tier A leads not added (NPI only): Broadway Vascular (Tinton Falls), Rejuveinate (Somerset), Unnati Vascular (South Plainfield).

**AAAHC/QuadA clean-up (2026-12-11, main-chat decision)**
- Removed every aaahc.org and quada.org citation from all three NJ areas. Accreditation facts that only AAAHC gave are now "[accreditation detail removed]". Accreditor names the NJ DOH ASC list gives are kept and credited to NJ DOH.
- Dropped: the USA Vascular Trenton site from the Central Jersey USA Clinics row (found only through AAAHC). No facility rows were dropped: every affected row still has NPI and CMS POS/Care Compare or NJ DOH sources.
- Counts unchanged: North 35 (A 14, B 12, C 9), Central 58 (A 12, B 34, C 12), South 30 (A 9, B 12, C 9); total 123.

**Websites cleanup (2026-12-11)**
- All 95 placeholder `website` values fixed (Central 51, North 25, South 19): 29 now hold an official URL, 66 are "None found". All 123 NJ rows are now a URL or "None found"; all three areas rebuilt. No tiers or other fields changed.
- Most small ASCs and solo vein practices have no site of their own. Doubtful URLs (found only in directory or price-transparency listings, or couldn't be opened here) say so in notes: Cardio Medical & Vein, Surgery Center at Hamilton, Physicians' Surgicenter, Raritan Valley SC, Vascular Epicenter, NNJ Eye Institute, First GI, Advanced Vascular Associates, Pulse Vascular, DKP GI, Premier Orthopaedic, Heart House.
- **Possible tier changes, flagged in notes and not made (verify):** Virtua's locations page lists Endo Surgi Center of Old Bridge, Campus Eye Group ASC (Central) and Bergen-Passaic Cataract (North): likely Virtua JVs, so B → C, as with Seashore. Hamilton Endoscopy & Surgery Center is on rwjbh.org's locations page (possible RWJBarnabas stake). Franklin Surgical Center: a 2018 trade-press item ties it to SCA. Teaneck Gastroenterology & Endoscopy Center: a price-transparency listing ties it to Covenant Physician Partners (PE-backed GI platform). North Jersey Vein Laser Center shares its address with CVR's North Bergen clinic (may have been absorbed).
- **Chains:** possible new chain for chains.md: Covenant Physician Partners (Teaneck). Inspira's own site lists Ambulatory Care Center (Vineland), which supports the Inspira tie. NASPAC has a Penn Medicine practice page (check for a Penn affiliation).

**Ownership-ties pass (2026-12-11)**
Sources: search results only (virtua.org, rwjbh.org, pennmedicine.org and beckersasc.com can't be fetched here; NJ DOH's ASC list shows no owners). Counts now North 35 (A 14, B 11, C 10), Central 58 (A 12, B 32, C 14), South 30 (A 9, B 12, C 9); total 123 (A 35, B 55, C 33).
- **Bergen-Passaic Cataract (North): B → C.** Becker's and SCA's release (c. 2016): jointly owned by SCA, Virtua and physician investors. `chain` SCA Health; Virtua Health. Same coverage says the SCA–Virtua NJ partnership spans nine centers, so SCA may sit behind other Virtua JV rows.
- **Campus Eye Group ASC (Central): B → C.** Jan 2022: The Beekman Group (PE) partnered with Campus Eye via Campus Eye Holdings (with Total Eye Care, Levittown PA), which partnered with Virtua to manage the surgery center; Virtua lists it among its JV ASCs. `chain` Virtua Health.
- **Endo Surgi Center of Old Bridge (Central): B → C (verify)**, on the Seashore basis: Virtua location page only, no deal news, not on Virtua's award lists. Back to B if Virtua holds no equity.
- **Teaneck GI & Endoscopy (North): stays B, `chain` Allied Digestive Health.** Allied job postings call Teaneck Gastroenterology "a division of Allied Digestive Health". The Covenant tie is one price-transparency listing with no Covenant source: probably stale, so don't log Teaneck under Covenant yet. Who owns the ASC entity still needs checking.
- **Hamilton Endoscopy (Central): stays B, `chain` RWJBarnabas Health, verify.** RWJBH calls it part of its "family" (location page, 2023 blog post), with no stake given and no JV news. C if RWJBH holds 50% or more.
- **Franklin Surgical Center (Central): stays B, chain blank, verify.** The SCA tie is only a CB Insights profile (2016 peripheral vascular program). CMS resurveyed it in 2023 (active).
- **North Jersey Vein Laser Center (North): stays A, STATUS UNCERTAIN.** No link to CVR found; Dr. Hadaya now appears at Trenton/Hamilton and Huntingdon Valley PA. Probably wound down: call before pitching, drop if disconnected.
- **NASPAC (South, Hainesport): affiliation only.** Penn Medicine lists it as an "independent practice", providers not Penn-employed. Tiers unchanged.
- **Every NJ `chain` value is now an exact bold name from chains.md** (multiple parents joined with "; ", qualifiers moved to notes). Changed: CCG, USPI (Tenet), SCA Health (incl. PE GI), VIP (Vein Specialist Centers, possible only), Azura, Virtua, NASPAC / Relievus / Wills Eye (all three use the combined row name), AtlantiCare, Inspira and Hunterdon (all use the combined NJ smaller-systems row name).
- **For chains.md:**
  - New parent: **The Beekman Group / Campus Eye Holdings** (PE eye-care platform; Campus Eye Group ASC, Hamilton Square, NJ Central; Total Eye Care, Levittown PA, which is PA Philadelphia area: check the PA list).
  - Add to rows: Allied Digestive Health (Teaneck Gastroenterology, NJ North). SCA Health (Bergen-Passaic, with Virtua, NJ North). Virtua (Campus Eye and Old Bridge confirmed as listed; drop "pending NJ review"). Penn Medicine (NASPAC is an independent directory listing, not Penn: remove the "check"). Covenant (the Teaneck tie is weak; mark it "unconfirmed, likely Allied").
  - Suggestion: split the combined "AtlantiCare, Inspira, Hunterdon, …" row (and maybe "North American Spine & Pain / Relievus / Wills Eye") into separate rows, so each `chain` value names one parent.

> Handled by main on 2026-12-14: Medicare gap pass below (chains.md updated; questions passed to the user in decisions.md; Rockland T&V item queued for the NY chat).

**Medicare gap pass 2026-12-14:** NJ now **135 (A 46 · B 55 · C 34)**, was 123. Worked the 8 unlisted non-hospital sites with 100+ office services in `coordination/medicare-seed/NJ.csv`, the unlisted non-hospital groups with 100+ in `NJ_groups.csv`, and the Hunterdon/Warren cluster. Checked against the NPI registry API and web search (practice sites mostly not fetchable; search results only). Each new row's notes give its Medicare 2024 office volume and code mix. Nothing was sent, no emails guessed.

- **Added (12 rows: 11 A, 1 C):**
  - **Central Jersey +7 (6 A, 1 C):** Princeton Surgical Associates (Plainsboro, 475 vein; Goldman is independent per Penn's directory); Somerset Surgical Specialists (Somerville, 144 PAD + 282 vein, Dr. Imegwu; verify not RWJBH-employed); Advanced Heart & Vascular of Central Jersey (Colts Neck, Dr. Farrugia, 124 PAD; the old QuadA-only lead, now sourced from NPI/Medicare); Northeast Kidney Care (Brick; 2024 roll-up of 5 NJ nephrology practices incl. Regional Nephrology Associates; covers the Haddon Renal seed row, Dr. Jagpal 170 dialysis access; verify where access cases are done and who funds it); **Hunterdon edge:** The Vein Institute of Hunterdon / Hunterdon Cardiovascular Associates (Clinton, Dr. Tonnessen, 101 vein) and Advanced Heart and Vascular Institute of Hunterdon (Flemington, Dr. Espinoza, 51 PAD); **C:** United Vein & Vascular Centers – Vascular Health (Freehold, Parsippany; NJ UVC Medical LLC, Secaucus).
  - **North Jersey +5 A:** Comprehensive Cardiovascular Consultants of NJ (Dr. Anjum Tanwir, Union, 586 PAD, also billed via Access Medicine NJ, Newark); Apex Heart and Vascular Care (Dr. Anuj Shah, Passaic, 182); DMAC Vascular Lab (Glen Ridge, 120 PAD allocated, Dr. Wilderman; owner/operator unknown); Bergen Surgical Specialists (Hackensack, 188 allocated; shared surgeons, office lab not confirmed); Alliance Orthopedics / All Be Healthy LLC (pain doctors billing 300 vein ablations at Englewood Cliffs (F & D Medical co-tenant) and Fair Lawn; weak fit, verify vein service and ownership).
- **Already listed / covered (notes added):**
  - New Jersey Medical Services Group (Green Brook, 227) and Jersey Shore Cardiothoracic & Vascular (Ocean, 175) are **Metro Vein**: Dr. Hammoud (Florham Park/Warren) and Dr. Squillaro (Brick clinic) registered at old addresses. Central Metro Vein row now Marlboro, Princeton, Brick, Warren, Edison.
  - NJ UVC Medical LLC (Jersey City, 121) = UVVC (dba in NPI); on the new UVVC row. Vascular Care Centers LLC (Voorhees, Dr. Mir Ahmad, 111 dialysis, NPI 2026) noted there as a likely new UVVC South Jersey site.
  - Haddon Renal Medical Specialists and Regional Nephrology Associates: on the Northeast Kidney Care row.
  - Charles L Dietzek DO PC (178 vein): Vein & Vascular Institute (South, listed); volume noted.
  - Bergen Thoracic & Vascular Associates (Englewood, Dr. Kurt Wengerter, 183 dialysis access): the NJ arm of **Rockland Thoracic & Vascular** (NY Hudson Valley row). Not added in NJ; **for the NY chat:** add the Englewood office (25 Rockwood Pl, Suite 330) to that row's notes.
  - Shah Anuj MD PC = Apex (added); Access Medicine NJ = Tanwir row.
- **Dropped:**
  - Practice Associates Medical Group, Cardiovascular Health Consultants PA and Premier Health Associates (Newton, Sussex): Atlantic Health / Atlantic Medical Group employed vascular surgeons. **Flag:** these are the Advanced Vascular Associates surgeons (North, tier A, 131 Madison Ave); AVA may now be Atlantic-employed. Note added to its row; verify, then C or drop.
  - Garden State Healthcare Associates (Bayonne): urgent-care/ER group; volume is shared cardiologists/radiologists.
  - Atlantic Radiologists PA, Jersey Shore Imaging, The Radiology Group of NJ: radiology groups whose totals come from shared doctors. Dr. Bobby Rupani (Radiology Group of NJ, Hackettstown/Stanhope, 93) is Atlantic Health / Hackettstown Medical Center affiliated.
- **Hunterdon/Warren cluster (~357):** Hunterdon Medical Center's 101 is Dr. Tonnessen's (added as the Vein Institute). Flemington Radiology Associates (Dr. Andrew Cortes, 86 vein) bills through Vein Treatment NJ LLC / NJ Vein Medical / Ellison Medical Group Vein Treatment Center, i.e. **VIP Medical Group** (Vein Treatment Clinic): chain, not added (a Flemington site may belong on the VIP rows). Radiology Group of NJ (Hackettstown): Atlantic, dropped. Hei Jin Chung MD PC (Phillipsburg, Warren, 26 vein; also bills Capital Vein and Pain, PA side): small, not added. Independent: only Tonnessen and Espinoza, both added as labelled Hunterdon edge rows in Central Jersey. No new area folder.
- **Chains / chains.md:**
  - **United Vein & Vascular Centers** has NJ now: Vascular Health (Freehold, 77 Schanck Rd; Parsippany, 299 Cherry Hill Rd), joined 2025-10-06; NJ billing entity **NJ UVC Medical LLC** (NPI 1740968742, Secaucus; Jersey City doctor); likely Voorhees (Vascular Care Centers LLC). Listed once in NJ Central.
  - **Metro Vein Centers**: NJ sites add Brick (525 Jack Martin Blvd), Warren (34 Mountain Blvd), Edison; doctors Squillaro, Hammoud bill through New Jersey Medical Services Group LLC.
  - **VIP Medical Group**: NJ Medicare entities Vein Treatment NJ LLC, NJ Vein Medical LLC, Ellison Medical Group Vein Treatment Center (Dr. Cortes, Flemington area).
  - **Atlantic Health System**: Medicare entity Practice Associates Medical Group (= Atlantic Medical Group); possible absorption of Advanced Vascular Associates.
  - New, for section 2 if wanted: **Northeast Kidney Care** (independent NJ nephrology roll-up, 2024, 26 locations; incl. Regional Nephrology Associates, Nephrological Associates).
- **Questions:**
  - Northeast Kidney Care: keep tier A as a nephrology group, or treat as a referral source like the NY Island Nephrology question? Same issue: the access cases may be done at an Azura/Virtua center.
  - Alliance Orthopedics: keep as a weak tier A, or drop as non-fit (pain practice)?
  - Hunterdon/Warren/Sussex have no area. Two Hunterdon rows sit in Central as edge rows; is a small Hunterdon/Somerset-west area worth doing later? (The seed shows little independent volume there.)

<<<<<<< HEAD
> Handled by main on 2026-12-14: follow-ups below merged (chains.md Atlantic note updated).

**Gap-pass follow-ups 2026-12-14:** NJ still **135, now A 43 · B 55 · C 37** (was A 46 · C 34). No rows added or dropped. North and Central rebuilt.
- **Referral sources (tier C, chain empty, notes start "Referral source:"):** Northeast Kidney Care (Central; no own access suite found; ~170 dialysis-access services clearly theirs, cases likely at Azura/Virtua or hospital centers) and Alliance Orthopedics (North; pain practice, 300 vein ablations, no advertised vein service).
- **Advanced Vascular Associates → C, `chain` "Atlantic Health System":** renamed "Atlantic Vascular (Atlantic Medical Group; formerly Advanced Vascular Associates)". Atlantic Health's own pages list Atlantic Vascular at both AVA addresses (65 and 131 Madison Ave, Morristown), a directory gives the same phone, and Atlantic's directory lists Drs. Patel and Riaz under Atlantic Medical Group. Kept as a row because the practice still runs under a new name. **For chains.md:** the Atlantic Health note can change from "verify" to "confirmed: AVA is now Atlantic Vascular (Atlantic Medical Group), NJ North, C".
=======
> Handled by main on 2026-12-18: ZIP fixes below merged.

**ZIP fixes 2026-12-18** (main-authorized fix job; CRM map couldn't place this row):
- Metro Vein Centers – Marlboro/Princeton/Brick/Warren/Edison → 475 County Road 520, Suite 104, Marlboro, NJ 07746 (metroveincenters.com Marlboro page). Princeton (811 Executive Dr, 08540), Brick (525 Jack Martin Blvd, Ste 200) and the others are in notes.
>>>>>>> origin/claude/basement-room-planning-u8v21i
