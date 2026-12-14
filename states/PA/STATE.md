# Pennsylvania (PA)

Owned by the **PA state chat**. Only that chat edits this folder (helpers write their own area folders inside it).

## Areas

| Area | Folder | Status | Notes |
|---|---|---|---|
| Philadelphia & suburbs | `philadelphia` | Done | 35 (A 14, B 12, C 9); +1 Medicare gap pass 2026-12-14; +1 Metro Vein Trevose (C) on gap-pass follow-ups 2026-12-14. Verified 2026-12-11: CMS POS, DOH licensed-ASC list (PASDA) + surveys, 2024 Medicare billing, NPI. Philadelphia + Bucks, Montgomery, Delaware, Chester. |
| Pittsburgh | `pittsburgh` | Done | 34 (A 11, B 15, C 8); +6 DOH-licensed ASCs 2026-12-11; +2 Central PA edge rows (Johnstown, Altoona) 2026-12-14. Verified 2026-12-11: CMS POS, DOH licensed-ASC list + surveys, 2024 Medicare billing, NPI. Allegheny + Butler, Washington, Westmoreland, Beaver. Independent vascular thin. |
| Lehigh Valley | `lehigh-valley` | Done | 15 (A 1, B 8, C 6). Verified 2026-12-11: 8 tier A dropped (no office vascular billing / retired / absorbed), 3 B dropped (closed). LVHN/Jefferson and St. Luke's employ all office vein/vascular doctors; the one A is weak. |
| Harrisburg/Lancaster/York | `harrisburg-lancaster-york` | Done | 30 (A 7, B 15, C 8), ASCs checked against PA DOH licensed-ASC list (PASDA, Sep 2025). Dauphin, Cumberland, Lancaster, York. Small independent pool: UPMC, Penn State Health, WellSpan and LGH employ most vascular/IR. 2026-12-11 |
| Scranton/Wilkes-Barre | `scranton-wilkes-barre` | Done | 19 (A 5, B 8, C 6). Lackawanna + Luzerne (+1 Wayne ASC). Thin: Geisinger, LVHN/Jefferson and Tenor Health employ nearly all vascular/IR; A2–A5 weak. ASCs checked vs DOH list, DOH surveys, CMS POS. 2026-12-11 |
| Erie | `erie` | Done | 8 (A 1, B 1, C 6). Erie + Crawford + Warren. Very thin: UPMC Hamot, AHN Saint Vincent and LECOM employ nearly all vascular/cardiology; no independent office PAD/dialysis-access billing in 2024. 2026-12-11 |
| Venango/Mercer | `venango-mercer` | Done | 4 (A 1, B 2, C 1). Venango + Mercer. Very thin: only 3 licensed ASCs; no in-office vein/PAD/dialysis-access billing in 2024. 2026-12-11 |

Status values: Not started · Searching · Done · Verifying (calls under way) · Paused.
To add an area: add a row here, then `/area-search PA <folder>`.

Original three areas done (2026-12-11); verification passes running. All six PA areas searched and verified (2026-12-11): 141 facilities (A 37, B 61, C 43) across 7 areas incl. Venango/Mercer. After the Medicare gap pass (2026-12-14): 144 (A 40, B 61, C 43). After the gap-pass follow-ups (2026-12-14): 145 (A 40, B 61, C 44). Next: verification calls, or Venango/Mercer if the main chat wants more.

## Where to look
PA DOH ambulatory surgical facility list, NPI registry, CMS ASC list.

## State notes
- Sources that work here: NPI registry API, data.cms.gov ASC list, IAC vein-center list. Care Compare, AAAHC, QuadA and Joint Commission search pages need a browser or block automated requests (JC 403); apps.health.pa.gov is blocked by the proxy, so **PA state licensure is not yet checked** for any area.
- Dr. James McGuckin's network (Peripheral Vascular Institute / Main Line Vascular Institute / Vascular Access Centers, HQ Philadelphia) is listed once as tier A under Philadelphia (main-chat decision 2026-12-11); its Cranberry, Bethlehem and East Stroudsburg sites are notes in that row, not rows of their own. If a PE/corporate owner turns up, move it to tier C and tell the main chat.
- Precision Vein Care (Lansdale, also Bethlehem) is listed under Philadelphia; Lehigh Valley skips it.

### Philadelphia & suburbs: top leads
1. Atlas Cardiovascular Care / Vascular Surgical Specialists (West Chester): vascular group with its own ASC, IAC-accredited. (610) 430-8272.
2. Peripheral Vascular Institute / Main Line Vascular Institute (Dr. James McGuckin): IR-led PAD and dialysis access, 4220 Market St and King of Prussia; founder of the ~21-site Vascular Access Centers network.
3. BMMSA Heart & Vascular Center of the Main Line (Bryn Mawr): independent multi-specialty group's cardiovascular ASC; CEO Joe DeSilva (peripheral work unconfirmed).
4. Metro Vascular Center (235 N Broad St): independent nephrology group's dialysis-access ASC; administrator Jennifer Maximenko.
5. Mid-Atlantic Vein & Vascular Institute (5600 Chestnut St): Dr. Haytham Albizem, registered ASC.

Doubtful: Philadelphia Surgi Center (STATUS UNCERTAIN: MapQuest closed, still on CMS list); Grant Surgicenter (one listing says closed); stale NPI records for Artery and Vein Institute, Center for Advanced Vein Therapy, Vincera, Turks Head; Cardiology Consultants of Philadelphia left out pending ownership check ("Penn Medicine CCP" NPI); Pennsylvania Phlebology Group (Exton) left out, Oak Brook IL mailing address suggests a chain.

**Philadelphia verification (2026-12-11):** CMS Provider of Services ASC file (data.cms.gov) and AAAHC used; IAC citations removed (rule 0). Removed: Endoscopic Associates (Medicare ASC ended 2012), Grant Surgicenter (ended 2025-08-01), Azura Langhorne (ended 2022) and Elkins Park (ended 2025-01-31). Added tier B: Abington Surgical Center (Willow Grove, AAAHC lists Vascular), Advanced Surgical Ambulatory Partners of Havertown (certified 2026-05, AAAHC lists IR; shares CEO Amanda Ricca with Fort Washington Surgery Center). Corrected: Metro Vascular (nephrology group's ASC lost certification 2021; certified ASC there is now "Metro Vascular Care", K&H Medical Phil PLLC, possibly USA Clinics: verify); McGuckin's Market St ASC lost Medicare certification 2023-01-07 (ask if it still runs as an office lab); Atlas ASC not yet Medicare-certified. Philadelphia Surgi Center is probably open (still certified, AAAHC).  PA DOH licensure still unchecked (locator not found; www.pa.gov and imagery.pasda.psu.edu blocked).

**Philadelphia rule-0 cleanup (2026-12-11):** all AAAHC/QuadA citations and AAAHC-only facts removed; replaced with CMS POS, PA DOH Surveys Posted (latest survey month on every licensed ASC) and 2024 Medicare billing. Confirmed: BMMSA does peripheral work (ASC billed 37227/37229); Mid-Atlantic Vein & Vascular does office atherectomy and venous stents (strong A); Artery and Vein Institute and Kowalski active; Philadelphia Surgi Center, Vincera, Turks Head open. Added A (verify): Wolf Vascular Institute (Bala Cynwyd; office atherectomy/stent; FL/NY phones, linked to Metro Vascular Care) and The IR Center – Chesterbrook (DOH-licensed ASC only; no NPI/phone; could be system-owned). Dropped by state chat: Cardiology & Endovascular Interventional Associates (only echo billing). Still unconfirmed: Center for Advanced Vein Therapy; Precision Vein Care's Lansdale office (physician bills from Allentown); AMS peripheral work.

### Pittsburgh: top leads
1. Greater Pittsburgh Vascular Associates / Jefferson Cardiology Association (Jefferson Hills; Dr. Gennady Geskin, President/owner): office-based peripheral cath lab plus Greater Pittsburgh Surgery ASC and US Cardio Washington ASC, ~7 sites. Strongest lead.
2. TMA Vascular Access Center (Bridgeville; Dr. Pradip Teredesai): independent nephrology group's AAAHC-accredited, Medicare-certified dialysis-access ASC.
3. Pittsburgh Vein Center (Monroeville; Dr. Mario Plaza-Ponte): independent vein office.
4. Vein Institute of Pittsburgh (Warrendale; Dr. Terrance Krysinski): independent vein practice.
5. Wallace Vascular / Integrated Vascular & IR Associates (Cranberry): shares 51 Dutilh Rd Ste 100 with Vascular Access Centers and GPS Cranberry ASC; check ownership before pitching.

Doubtful: Happel Laser & Vein (STATUS UNCERTAIN: physician reportedly died 2020, NPI active); Vein Institute's Robinson site listed closed; Vista Veins and Vein Wellness Clinic NPI-only; Dr. Drnovsek (Vein Specialists of Pittsburgh) may now be AHN-employed; Pittsburgh Cardiac & Vascular, peripheral work unconfirmed; Tri-State Surgery Center may be tied to Washington Health System/WVU Medicine; Gamma, Southwestern ASC, Pittsburgh Orthopaedic Surgical Suites ownership unknown; Benbrook open/closed conflict (still AAAHC-accredited). Sources: AAAHC search worked for this area; the IAC and QuadA locators were blocked by the permission system and not checked.

**Pittsburgh verification (2026-12-11):** PA DOH monthly "Surveys Posted" lists (apps.health.pa.gov/surveyspostedDAAC/DAAC-SurveysPosted_YYYYMM.aspx, Jan 2024–Nov 2026) used as licence evidence: every listed ASC was surveyed (not a formal licence lookup). data.cms.gov 2024 Medicare billing by provider/service confirmed in-office work. **QuadA, AAAHC and IAC dropped under rule 0** (QuadA terms ban commercial use and automated access; AAAHC allows personal non-commercial use only); AAAHC-only details removed, rows marked "[AAAHC detail removed]". Removed: Happel Laser & Vein (very likely closed: physician reported dead 2020, NPI stale). Merged: Vein Wellness Clinic into TMA row (TMA nephrologist). Moved to C: Digestive Health & Endoscopy Center (UPMC; now in UPMC row with UPMC South, West Mifflin, St. Margaret Harmar, Children's North, REI). Added B: Surgery Center at Cranberry (SCAC LLC; possibly eye-only). Confirmed: Vein Institute of Pittsburgh busy (301 in-office ablations 2024); Greater Pittsburgh Vascular does in-office ablation and ASC PAD work, second licensed ASC "Greater Pittsburgh Surgery Washington"; Benbrook open. Dr. Drnovsek (Oakmont) STATUS UNCERTAIN (NPI now Las Vegas). Laurel Surgical Center (Greensburg) is Independence Health, not independent.

### Lehigh Valley: top leads
1. Progressive Physician Associates (Bethlehem; NPI 1881646859; (610) 868-1100): private IR/vascular surgery group, 100+ providers; staffs St. Luke's Vascular Center sites, so ask whether they run their own office lab.
2. Peter J. Isaac, DO, LLC (Allentown, 1275 S Cedar Crest Blvd): solo vascular surgeon; address conflicts across directories.
3. Tahir & Hashemi (Allentown, 451 W Chew St): vascular surgery; may be winding down (one listing: no new patients).
4. MVM Health / Relevium Pain and Vein (East Stroudsburg): pain and vein; NJ/MD phone numbers, verify.
5. Coventry Cardiology / Dr. Mascarenhas (Easton): independent interventional cardiology, peripheral work unconfirmed.

Doubtful: Northwood Surgery Center (building for sale, not on CMS list), Valley Ambulatory Surgical Center (building sold 2025), Springhouse Surgical (NPI stale since 2008), Bethlehem Endoscopy (one listing closed, on 2025 CMS list), ASA Surgical Center (NPI from 2026-12-03, likely not open yet); Center for Specialized Surgery may be a St. Luke's JV; Surgery Center of Allentown and College Heights Endoscopy share a president. Left out: Peripheral Vascular Surgeons PC (now LVHN), Precision Vein Care Bethlehem (under Philadelphia). ppadoctors.com is outside the allowed network.

**Licence sweep + Lehigh re-verification (2026-12-11):** every ASC in Philadelphia, Pittsburgh and Lehigh Valley checked against the PA DOH licensed-ASC list (PASDA, Sep 2025); its website field exposed owners.
- Lehigh Valley: dropped Tahir & Hashemi and Peter J. Isaac (no 2023–24 billing, likely retired), Advanced Cardiac Care (absorbed by St. Luke's), Coventry Cardiology (non-invasive, NJ office), Devendra Amin (tests only), MVM Health/Relevium (no vein billing), Genesis Vascular and East Penn Heart (no evidence they operate); Bethlehem Endoscopy (CMS ended 2024-12-12), Northwood (ended 2025-02-01), Springhouse (never licensed). Progressive Physician Associates kept as only (weak) A: all its IR/vascular billing is in hospitals. Hamilton Surgical tagged SightMD / Sight Growth Partners (verify). St. Luke's Twin Rivers closed as an ASC (2024-04-20), replaced by St. Luke's Anderson ASC and West End Endoscopy. McGuckin's Lehigh Valley Vascular Institute is CMS-active but not DOH-licensed (note under Philadelphia).
- Philadelphia: counts unchanged. Vincera tagged Rothman Orthopaedics (B, verify); Trevose is Delaware Valley Pain & Spine; Turks Head also runs Vision One Laser & Surgery Center (Exton), so one pitch covers both; Philadelphia Surgi Center is Dr. Gabay's cosmetic practice; SCA/USDH row gained Sellersville, Lansdale, Downingtown, Pottstown; Main Line Endoscopy East STATUS UNCERTAIN (DOH-listed, CMS ended 2024). Atlas, PVI and Mid-Atlantic Vein are not DOH-licensed ASCs (office-based).
- Pittsburgh: McCandless and North Shore Endoscopy merged into the AHN row (ahn.org; CMS ended 2025); Associates Surgery Centers B to C (Spectrum Vision Partners/OCLI); Pittsburgh North Surgical Center B to C (DOH website lifelinevascular.com; back to B if Lifeline only manages it); Wallace Vascular / Integrated VIR row flagged as possibly Lifeline-affiliated (same phone); Delmont retyped plastic surgery; American Access Care of Pittsburgh (Azura) not on DOH/CMS lists, STATUS UNCERTAIN. Licensed ASCs not yet rows (candidates if wanted): Western Pennsylvania Surgery Center (Wexford, Aliquippa), Radiance (Bridgeville), Spartan Health Surgicenter (Monongahela), Southwestern PA Eye Surgery Center (Washington), 20/20 Surgery Center (Greensburg), Premier Surgery Center of Pittsburgh (Wexford), Southwestern Endoscopy Center (Uniontown, US Digestive Health).

**Pittsburgh DOH-list additions (2026-12-11, approved by main):** added B: Western Pennsylvania Surgery Center (Wexford + Aliquippa; likely hand/upper-extremity ortho), Radiance (Bridgeville; ortho, pain, podiatry, plastics), Spartan Health Surgicenter (Monongahela; multi-specialty JV with Monongahela Valley Hospital / Penn Highlands; C if hospital holds majority), Southwestern PA Eye Surgery Center (Washington; eye-only), 20/20 Surgery Center (Greensburg; eye-only); added C: Southwestern Endoscopy Center (Uniontown, US Digestive Health). Left out: Premier Surgery Center of Pittsburgh (single plastic-surgery practice's in-office ASC). All 7 CMS-active and DOH-surveyed through 2026.

### Harrisburg/Lancaster/York: top leads
1. Cardiovascular Experts of PA / Advanced Limb Salvage Center (Camp Hill; Dr. Rajesh Dave): physician-owned cardiovascular ASC (CCN 39C0001378, DOH surveyed Nov 2026) billing atherectomy in 2024. Check Dr. Dave isn't Penn State Health-employed.
2. Cardiovascular Specialists of York (Hanover; Dr. David Gilbert, owner): office atherectomy plus high-volume vein ablation. Use (717) 814-5052 (old number now UPMC).
3. Advanced Vein & Laser Center (York and Lancaster; Drs. Heird and Winand): busy office ablation; Lancaster office shows "Closed" on MapQuest, verify.
4. QITA, Quantum Imaging & Therapeutic Associates (Lewisberry): independent IR/radiology group (~60–80 radiologists), office dialysis-access work; its ASC entity has no current Medicare certification.
5. Vascular Health Specialists (York; Dr. Nancy Harthun): solo vascular surgeon, office ablations; only a Maryland phone listed.

PA DOH licence check (2026-12-11): the DOH licensed ASC list is on the PASDA mirror (DepHealth map service, layer "DOH Ambulatory Surgery Centers 202509"; public state data, no use limits found) and gives each ASC's website. Changes: Carlisle Endoscopy Center moved to C (US Digestive Health/SCA); Hanover Surgicenter is UPMC (STATUS UNCERTAIN, Medicare ended 2025-07-10); QITA's ASC probably not running (UPMC Community Surgery Center in that building); Capital Surgery and Laser Center (website vistauraeye.com) may belong to a PE eye platform, verify; Pennsylvania Eye Surgery Center confirmed Memorial Eye Institute (Vision Innovation Partners). Owning groups found: Premier Eye Care, Susquehanna Pain Center, Keystone Urology Specialists (check for PE/MSO partner), GI Associates of Central PA, Hillside Pain.
Doubtful: Apple Hill Surgical Center put in C (WellSpan stake, split not public; B if physicians hold majority); North Pointe Surgery Center ownership unknown (kept B); Medicare terminated and left out: Grandview Surgery & Laser (2024), Hillside Endoscopy (2024), Hanover Surgicenter (2025); UPMC Leader Surgery Center lost its Medicare number 2023 but still DOH-surveyed; a BBB listing puts USA Vein Clinics at 896 Plaza Blvd, Lancaster (same building as Advanced Vein & Laser), possibly stale. centerforvein.com, usaveinclinics.com and metroveincenters.com are blocked here.

### Scranton/Wilkes-Barre: top leads
1. NEPA Vascular Interventions / ISSWB ASC / NEPA Vascular Institute / Vascular & Vein Clinics of NEPA (ASC 1327 Hwy 315 Blvd, Wilkes-Barre; also Berwick, Scranton; Dr. John Guerriero, owner; Dr. Luis Nadal, IR): physician-owned licensed, Medicare-certified ASC (2023), 107 office ablations in 2024. Clear best lead. Check: one listing says the Wilkes-Barre suite is closed, and LVHN's directory lists the practice.
2. Surgical Specialists of Wyoming Valley (Plains; Drs. DeRojas, Yavorski): independent vascular surgery with office vascular lab; no office interventions found.
3. Northeastern Pennsylvania Cardiology Associates (Plains): independent cardiology; caths in hospital.
4. North Penn Cardiovascular Specialists (Clarks Summit; Dr. Samir Pancholy): interventional cardiology, independence to verify.
5. Kevin H. Olsen, MD, PC (Scranton): solo cardiologist, weak.

Doubtful: Hazleton Ambulatory Surgical Center (B) shares a DOH-listed website with USPI-linked Hazleton Surgery Center; move to C if the same operation. Northeast Regional Surgery Center ownership unknown. Left out as closed (CMS end dates): North East Surgery Center Dickson City (2023-12-22), Eynon Surgery Center (2023), Riverview ASC Kingston (2023). isswb.com and lvhn.org are blocked here.

### Erie: leads
1. Premier Surgical Center, Erie (B): eye-only ASC owned by Dr. E. Matthew Zimm, (814) 453-4575, ~364 cataract cases 2024; management partner Sunvera Group. Only real independent prospect.
2. Vascular & Endovascular Surgical Associates (A, STATUS UNCERTAIN): Dr. Carl Lauer, 145 W 23rd St, (814) 456-6663; no 2024 Medicare billing, linked to AHN Saint Vincent. Call first.
3. LECOM Ambulatory Surgery Center (C): opened Oct 2024 with a cath lab; benchmark/secondary-contract pitch to LECOM.

Doubtful: Pine Grove ASC (Russell) closed Dec 2024, left out; Saint Vincent's two centers DOH-licensed but Medicare ASC certification ended (2012, 2003); Premier's DOH website (premierexton.com) looks like a data error; Vista Veins' Erie address (2409 State St) unconfirmed, no row. Out of scope for later: The Surgery & Laser Center (Seneca, Venango Co.), Varis Vein Institute (Hermitage, Mercer Co.).

### Venango/Mercer: leads
1. Varis Vein Institute, Hermitage office (A): Ohio-based physician-owned vein group, Dr. Mehrdad Zarrinmakan (main office 8952 E Market St, Warren OH, (330) 856-5334); only independent vein practice in the two counties. Hermitage address not found; procedures likely billed from Ohio.
2. Hermitage Endoscopy Center (B): 949 N Hermitage Rd, (724) 979-8515, CCN 39C0001371; physician-owned (Dr. Adel Youssef, also Warren Gastro Endoscopy, OH).
3. LindenPointe Surgical Center (B): oral/maxillofacial ASC, Hermitage; newly licensed 2026, weak fit.
4. The Surgery & Laser Center, Seneca (C): 4-OR multi-specialty ASC, likely AmSurg JV (B if physician-majority).
Left out: Surgery Center at Linden Pointe / Advanced Pain and Rehab ASC (Medicare ended 2019, not licensed); Dr. Jon Henwood (hospital work only). pasurgerylaser.com, varisvein.com, northeastohiogastro.com blocked here.

## Handoff to main
_Items for the main chat: new chains (name + parent company + areas), questions, decisions needed. The main chat clears them after `/sync-main`._

> Handled by main on 2026-12-11: everything below, through the websites backfill (chains in `coordination/chains.md`, answers in `coordination/decisions.md`). Add new items below this line.

**Philadelphia & suburbs (done 2026-12-11)**: Handled by main on 2026-12-11 (chains logged; McGuckin network stays tier A in Philadelphia, see decisions.md; apps.health.pa.gov now allowed).
- Logged chains, PA sites (all tier C): **Azura** NE Phila (7959 Bustleton Ave), S Phila, Langhorne, Elkins Park ASC (managed); **USA Clinics Group** 8352 Bustleton Ave (possibly 2 S Broad St entities); **CVR** Bensalem, Horsham, King of Prussia, Wayne; **Surgery Partners** ReVaMP Heart & Vascular (510 N Broad St), MUVE West Chester and Chadds Ford (inferred from shared NPI official); **USPI** Grant Surgicenter, Premier at Exton. Not found: Metro Vein, VIP Medical Group, AmSurg.
- New chains:
  - **SCA Health (Optum)**, incl. **US Digestive Health**: Huntingdon Valley Surgery Center, GI-ASC on Red Lion Rd; Main Line Endoscopy Centers link inferred. Tier C.
  - **Ambulatory Cardiovascular Center of Pennsylvania** (Wayne): JV of Penn Medicine, Cardiology Consultants of Philadelphia, Cardiovascular Logistics and SCA Health. Tier C.
  - **Vascular Access Centers / Peripheral Vascular Institute** (Dr. James McGuckin, HQ Philadelphia, ~21 sites multi-state): physician-led; listed tier A in Philadelphia with chain noted. Question: keep as tier A independent group (like American Endovascular) or log as a chain?
  - **Encardia**: name on the ReVaMP NPI; may just be a Surgery Partners entity.
  - **Physicians Endoscopy**: majority owner of PGC Endoscopy since 2015 (not listed).
  - **Penn Medicine / Chester County Hospital**: minority partner in Turks Head Surgery Center (kept tier B).
  - Health-system ASCs named in area notes, not listed as rows: Jefferson (Navy Yard, Bala, Langhorne, Einstein Montgomery), Wills Eye Surgery Centers, ChristianaCare (Brinton Lake, Havertown), Trinity Health Mid-Atlantic (St. Mary, Nazareth), Main Line Health (Riddle, Bryn Mawr Ortho), Holy Redeemer, Grand View.

**Pittsburgh (done 2026-12-11)**
- Logged chains, PA sites (tier C): **USA Clinics Group** USA Vein Clinics Fox Chapel (300 Chapel Harbor Dr), Wexford (1000 Stonewood Dr), South Hills; **Azura** American Access Care of Pittsburgh (5910 Kirkwood St). Not found: CVR, Metro Vein, VIP, Surgery Partners, USPI, AmSurg.
- **Vascular Access Centers (McGuckin)**: second area, Vascular Access Center of Pittsburgh, 51 Dutilh Rd Ste 100, Cranberry (now a note in the Philadelphia row, per main decision).
- New chains:
  - **Allegheny Health Network (Highmark Health)**: 8 ASCs: Bethel Park, Monroeville, Wexford, North Fayette, Greensburg (endoscopy), Homestead (Waterfront), Sewickley (Edgeworth Commons), Monaca (Beaver Valley). AHN took over Heritage Valley Health System 2026-07-01. Tier C.
  - **UPMC**: UPMC East Side Surgery Center. Tier C.
  - **Independence Health System**: Surgery Center at Benbrook, Butler (JV with local doctors). Tier C.
  - Unknown out-of-state operator behind Pittsburgh North Surgical Center (GPS Cranberry LLC; NPI mailing address Deerfield, IL). Kept tier B, verify.

**Lehigh Valley (done 2026-12-11)**
- Logged chains (tier C): **Azura** Valley Access Center, 2014 City Line Rd, Bethlehem (also runs as Fresenius Vascular Care / Lifeline; JV with Valley Kidney Specialists). No other logged chain found.
- **Vascular Access Centers (McGuckin)**: third PA area: 3450 High Point Blvd, Bethlehem and 505 Independence Rd, East Stroudsburg (now notes in the Philadelphia row, per main decision).
- New chains:
  - **Lehigh Valley Health Network (Jefferson Health)**: ASCs Tilghman (formerly Westfield), Fairgrounds Surgical Center, Coordinated Health ASC Bethlehem, Pocono ASC Stroudsburg; plus endoscopy JVs now system-controlled (GI group joined LVHN 2024-12-31): Eastern PA Endoscopy (Allentown), Nazareth (Easton), Monroe (East Stroudsburg), Carbon-Schuylkill (Lehighton). Tier C. Jefferson also seen in Philadelphia notes.
  - **St. Luke's University Health Network**: St. Luke's Endoscopy Center–Twin Rivers, Easton. Tier C.
  - **Spectrum Vision Partners** (PE eye-ASC group): Valley Eye Surgical Center, Bethlehem (ownership from Mergr/Becker's, verify). Tier C.
  - **Axia Women's Health** (PE women's health): FPM Urogynecology Center, Allentown. Tier C.
  - Possible: **Genesis Vascular** (parent in West Berlin, NJ, unknown), kept tier A, verify.

**All PA areas done.** Summary for the board: Philadelphia 31 (A12 B11 C8), Pittsburgh 29 (A11 B13 C5), Lehigh Valley 26 (A9 B11 C6) = 86 facilities (McGuckin site rows folded into the Philadelphia row). Cross-area chains in PA: Vascular Access Centers/McGuckin (3 areas), Azura (Philadelphia, Pittsburgh, Lehigh Valley), USA Clinics (Philadelphia, Pittsburgh). PA licensure (DOH) not checked in any area; IAC/QuadA locators not queryable automatically.

**Philadelphia verification (2026-12-11)**
- **USA Clinics Group**: add Broad Street Professional Medical Services (AAAHC office-based surgery, IR + Vascular, Philadelphia); possibly K&H Medical Phil PLLC "Metro Vascular Care", 235 N Broad St (kept tier A with "USA Clinics Group? (verify)").
- **Foundation Surgery Affiliates**: Huntingdon Valley ASC is registered (NPI, AAAHC) as "Foundation Surgery Affiliates of Huntingdon Valley, LP", which conflicts with Becker's naming SCA Health as parent. Verify which owns it.
- Possible small group: Advanced Surgical Ambulatory Partners (Havertown) and Fort Washington Surgery Center share a CEO.
- Azura PA sites now: 2 Philadelphia ASCs only (Langhorne and Elkins Park terminated).

**Harrisburg/Lancaster/York (done 2026-12-11)**
- Logged chains here (tier C): **Center for Vein Restoration** Mechanicsburg (bought Calcagno & Rossi 2021), York and Hanover (former Premier Vein Specialists), first central-PA CVR sites; **SCA Health / US Digestive Health** MidAtlantic GI centers, Lancaster and Ephrata; **Constitution Surgery Alliance** JV at LOG Surgery Center, Lancaster (first PA site); health systems UPMC Central PA, Penn State Health, Penn Medicine LGH, and **WellSpan** (new to the board).
- New chains:
  - **Physicians Vein Clinics** (HQ Sioux Falls, SD): took over Vein Center of Lancaster end of 2024; also Lebanon and Reading. Busiest vein office in the area (487 VenaSeal services 2024). Tier C.
  - **Vision Innovation Partners** (Centre Partners, PE): owns Eyes of York; very likely also Pennsylvania Eye Surgery Center, Harrisburg (Memorial Eye Institute; same CFO on NPI), verify.
  - **Maryland Vascular Specialists** (Cockeysville, MD): independent group, ~15 sites, 3 in PA (Hanover, York); listed tier A here, ownership to verify.
  - For the record: Orthopedic Institute of PA (Slate Hill ASC) and OSS Health are physician groups (tier B).
- For NJ: **Relievus Surgery Center of Lancaster** (DOH surveyed Nov 2026) belongs to the Relievus group listed under NJ; left out here, add as a note on the NJ row.
- No McGuckin, Azura or Metro Vein site found here.

**Scranton/Wilkes-Barre (done 2026-12-11)**
- Logged chains (tier C): **AmSurg (Ascension)** Scranton Endoscopy Center and Surgical Specialty Center of NEPA, Forty Fort (AmSurg CEO on both NPIs); **USPI (likely, unconfirmed)** Hazleton Surgery Center and Gateway Surgery Center, Edwardsville; **Geisinger**; **Jefferson/LVHN** (incl. Dr. Brian Marien's Kingston office, now LVPG). Not found: USA Clinics, CVR, Metro Vein, VIP, Azura.
- **McGuckin**: Vascular Access Center of Kingston (517 Pierce St) added as a note in the Philadelphia row; McGuckin network now seen in 4 PA areas.
- New chains:
  - **Vision Innovation Partners** (Centre Partners PE): Northeastern Eye Institute and its Scranton ASC (bought 2021). Second PA area after Harrisburg/Lancaster/York. Tier C.
  - **Tenor Health Foundation**: nonprofit that bought the former Commonwealth Health/CHS hospitals 2026-02-01 (Regional Hospital of Scranton, Moses Taylor, Wilkes-Barre General); owns Intermountain Medical Group and the Center for Same Day Surgery at Wilkes-Barre General (likely JV). chains.md references to CHS/Commonwealth in NEPA should be updated.
  - Possible shared management: **Amanda Ricca** is CEO of Pain Center of Wyoming Valley (B here) and of Fort Washington Surgery Center and Advanced Surgical Ambulatory Partners of Havertown (both B in Philadelphia).

**Erie (done 2026-12-11)**
- Logged chains (tier C): **USA Clinics Group** USA Vein Clinics Erie, 2057 W 8th St (area's only busy office vein work; USA Clinics now in 3 PA areas); **Surgery Partners** Village SurgiCenter of Erie (equity split not public); **EyeSouth Partners** majority stake (2024) in Community Eye Care Specialists, Community Surgery & Laser Center, Warren (first PA site); **UPMC** Hamot Surgery Center; **AHN** Saint Vincent Surgery Center and Endoscopy Center (endoscopy opened as a JV with Physicians Endoscopy, now SCA Health).
- New chains:
  - **Sunvera Group** (Michigan eye-practice management): partnered with Premier Surgical Center / Dr. Zimm's practice, Jan 2023. Premier stays tier B (physician-owned).
  - **LECOM Health** (Erie health system): LECOM Ambulatory Surgery Center, Millcreek Community Hospital, Corry Memorial Hospital. Tier C.

**Licence sweep (2026-12-11), chain items**
- **Spectrum Vision Partners / OCLI**: Valley Eye Surgical Center (Bethlehem) and Associates Surgery Centers (West Mifflin, Pittsburgh). Tier C.
- **Lifeline Vascular Access**: Pittsburgh North Surgical Center, 51 Dutilh Rd, Cranberry (DOH website lifelinevascular.com); possibly the RMS Lifeline already in chains.md; Wallace Vascular / Integrated VIR may be affiliated.
- **Axia Women's Health**: FPM Urogynecology confirmed by DOH website.
- **SightMD / Sight Growth Partners**: Hamilton Surgical Institute, Allentown (B, verify).
- **Rothman Orthopaedics**: Vincera Surgery Center (B, verify).
- **Delaware Valley Pain & Spine**: Trevose Specialty Care Surgical Center (B).
- **US Digestive Health (SCA)**: + Sellersville, Lansdale, Downingtown, Pottstown, Uniontown.
- Twin Rivers (St. Luke's) and Grant (USPI) are closed as ASCs; Azura's Pittsburgh site is not on DOH/CMS lists.
- PA totals: Philadelphia 33, Pittsburgh 26, Lehigh Valley 15, Harrisburg/Lancaster/York 30, Scranton/Wilkes-Barre 19, Erie 8 = 131 (A 36, B 54, C 41).

**Pittsburgh additions (2026-12-11)**
- New: **Penn Highlands Healthcare / Monongahela Valley Hospital**, hospital JV partner in Spartan Health Surgicenter (kept B pending ownership split).
- US Digestive Health Uniontown now a row (already in chains.md).

**Venango/Mercer (done 2026-12-11)**
- Logged: **AmSurg** (likely) The Surgery & Laser Center, Seneca (LLC president a former AmSurg SVP; split unconfirmed).
- New: **Meadville Medical Center** owns Shenango Valley Cardiology (Hermitage); hospital-owned, no row.
- Systems, no rows: **Tenor Health Foundation** owns Sharon Regional since March 2025 (incl. Vein Center, 2395 Garden Way, Hermitage; cardiac services run with Butler Memorial / Independence Health since Jan 2026); UPMC Northwest and Horizon; AHN Grove City.
- PA total: 141 (A 37, B 61, C 43) across 7 areas.

**Websites backfill (done 2026-12-11)**
- Every row in all 7 PA areas now has `website` (141 rows): 104 rows filled or cleaned (18 were empty: Philadelphia 16, Lehigh Valley 2; the rest held notes like "Not found"/"DOH-listed"). 41 rows are "None found". Sources: PA DOH ASC layer (PASDA) websites and search results on the official domain; no directory links. All 7 areas rebuilt.
- Changed rows: **Varis Vein Institute** (Venango/Mercer) now has its Hermitage address, 701 N Hermitage Rd Ste 3, and phone (724) 979-4664 from varisvein.com. **Pittsburgh Cardiac & Vascular Associates** (Pittsburgh): AHN lists AGH Cardiology at the same suite, so it may now be part of AHN (Highmark). Tier unchanged; marked "verify" in notes.
- Note: the DOH layer's premierexton.com for Premier Surgical Center (Erie) is a data error; Erie row set to "None found".

**Medicare gap pass 2026-12-14** (seed: `coordination/medicare-seed/PA.csv` + `PA_groups.csv`, Medicare 2024 office services, threshold 50+)
- **Added (3, all tier A):**
  - Pittsburgh, edge row: **Johnstown Heart and Vascular Center / Johnstown Ambulatory Services PLLC** (Dr. Samir Hadeed; 374 Theatre Dr lab, 1027 Broad St registered office; 123 office PAD services, all atherectomy/stent; new PLLC registered 2026-01 at the lab). Strongest new PA lead.
  - Pittsburgh, edge row: **Central PA Cardiology LLC** (Altoona; Dr. Ziad Khoury; 82 = 56 PAD + 26 vein). Verify: he also bills through UPMC Altoona; drop if the practice is UPMC-owned.
  - Philadelphia: **Bucks Vein & Body LLC** (Quakertown; Dr. David Buckwalter; 99 vein). Own LLC since 2025, but he also bills through CVR and Metro Vein (New Jersey Medical Services Group), so part of the volume may be chain work; weak-to-medium A.
- **Already listed (notes added):** Bryn Mawr Medical Specialists Association = BMMSA (Philadelphia, A): not Main Line Health-employed (Dr. Mangalmurti bills only through BMMSA, 79 office vein; Penn Medicine calls BMMSA independent), so kept, not dropped. Imaging Associates of Hazleton / Vision Imaging of Kingston (140 dialysis access, Dr. Dawsey) = McGuckin's Vascular Access Center of Kingston, 517 Pierce St (note in the Philadelphia McGuckin row). Cardiovascular Specialists of York: see question 2.
- **Dropped / no row:** Pinnacle Health Medical Services and Pinnacle Health Regional Physicians (UPMC Central PA billing entities; their 53+53 is Dr. Gilbert's and Dr. Sturm's split volume). Other unassigned clusters: Centre (USA Vein Clinics billing at State College, a chain site, logged below; Mount Nittany/Penn State Health), Indiana (Indiana Regional Medical Center, hospital), Somerset (Windber hospital address; the surgeon bills through USA Vein Clinics), Berks (Berks Cardiologists, Dr. Trayer bills through Penn State Health), Blair (UPMC Altoona, hospital). All under 50 and hospital or chain.
- **Central PA decision:** I put Johnstown and Altoona in Pittsburgh as labelled edge rows for now (each row starts "EDGE ROW"). **Proposal:** a small `central-pa` area later (Cambria, Blair, Centre, Indiana, Somerset, plus Lycoming/Columbia/Clinton), mainly to search its ASCs. The office-lab yield is only these two rows plus one small independent vein office, so it is low priority. If approved, the two edge rows move there. Camp Hill's Cardiovascular Experts of PA is already in Harrisburg/Lancaster/York (A).
- **Lycoming/Columbia:** Susquehanna Valley Vein Center, Williamsport (Dr. Suzan McGary, own LLC, 1140 Sheridan St, (570) 326-1100) is independent but small (31 vein, under threshold). No row yet; add it if a Central PA area is opened. Columbia (Berwick, 107 vein) is NEPA Vascular, already listed in Scranton/Wilkes-Barre.
- **Chains (for chains.md):** **USA Clinics Group**: Medicare billing via Broad Street Professional Medical Services / USA Vein Clinics of Philadelphia and Pittsburgh LLC at 313 Logan Ave, State College (27 vein) and through a Windber surgeon (24 vein). New central-PA footprint, not listed. **Center for Vein Restoration / Metro Vein**: Dr. David Buckwalter (Quakertown) bills through both, as well as his own Bucks Vein & Body.
- **Questions for main:** (1) OK to keep the Johnstown/Altoona edge rows in Pittsburgh, or open `central-pa` now? (2) Dr. David Gilbert (Cardiovascular Specialists of York, A, 150 office services) now also reassigns to UPMC Pinnacle entities (2026-12 file). He may have joined UPMC; marked "verify independence" in the row. Move to C if confirmed.

> Handled by main on 2026-12-14: follow-ups below merged (Metro Vein chains row now lists PA).

**Gap-pass follow-ups 2026-12-14** (user answers: no `central-pa` area for now; Johnstown and Altoona edge rows stay in Pittsburgh)
- **Cardiovascular Specialists of York (Dr. David Gilbert), Harrisburg/Lancaster/York: kept A, independence not fully confirmed.** For: practice NPI still active with him as owner (Hanover and York offices); the practice site still calls it his private practice; no acquisition news. Against: UPMC's ProviderMatch lists him at UPMC Heart and Vascular Institute offices (Stock St, Hanover; Innovation Dr, York), and the 2026-12 file adds UPMC Pinnacle reassignments. Most likely part-time UPMC hospital work alongside his own lab. Row says to ask on the first call; move to C (UPMC) if the lab is now UPMC's.
- **Central PA Cardiology (Dr. Ziad Khoury), Pittsburgh edge row: kept A (independent).** It is his own multi-specialty group (Central PA Physicians Group, centralpapg.com, 4 offices); NPI updated 2026-08 lists only practice addresses. The UPMC Altoona billing is hospital work: UPMC lists him in its Altoona cardiology department and as affiliated with UPMC Altoona and Bedford. No sign UPMC owns the group.
- **Bucks Vein & Body, Philadelphia: no change.** Not a CVR or Metro Vein site (one directory lists a Metro Vein doctor at the same Quakertown suite; noted as a question for the first call).
- **Added: Metro Vein Centers – Trevose** (Philadelphia, C, chain Metro Vein Centers): 6 Neshaminy Interplex Ste 113, Trevose, Metro Vein's first PA clinic (2024). **For chains.md:** Metro Vein's row says "None in PA"; it should now list PA: Philadelphia (Trevose).
- Caveat: the practice websites and UPMC's directory are blocked from this session's network, so these checks used search-result summaries, the NPI registry API and the Medicare seed files.
- Rebuilt: philadelphia, pittsburgh, harrisburg-lancaster-york. PA now 145 (A 40, B 61, C 44).
