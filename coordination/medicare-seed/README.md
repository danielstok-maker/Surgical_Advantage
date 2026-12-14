# Medicare seed lists: office-based peripheral vascular sites

Built by `tools/medicare_sites.py` (re-run: `python3 tools/medicare_sites.py --states NY NJ PA CT FL --year 2024 --summary`). Public data only; nothing was emailed, called or submitted. No AcuityMD data is used or copied here.

## Source

- **CMS "Medicare Physician & Other Practitioners – by Provider and Service", data year 2024** (latest in the data.cms.gov catalog as of 2026-12-14; released 2026-05). Pulled through the data-api, filtered by state and HCPCS code.
- **CMS "Revalidation Clinic Group Practice Reassignment", 2026-12-01 release**: the Medicare group(s) each doctor bills through.
- **NPPES NPI registry API v2.1**: organization NPIs registered with a practice location at each site address (name and DBA).
- **Zip → county**: `zip_county.csv`, built from the `zipcodes` PyPI package (the Census crosswalk host is blocked in this environment). CT uses the old 8 counties.

## Codes (grouped)

| Column | Codes | Note |
|---|---|---|
| `svc_pad` | 37220–37235 | PAD revascularization (angioplasty, atherectomy, stent): what AcuityMD counts |
| `svc_lith_ath_c` | C9764–C9775 | Hospital outpatient (OPPS) codes: **always 0** in this physician file, as expected |
| `svc_vein` | 36473–36476, 36478, 36479, 36482, 36483 | Vein ablation (RF, laser, MOCA, glue) |
| `svc_dialysis` | 36901–36909 | Dialysis access (fistulagram, angioplasty, stent, embolization of access) |
| `svc_embo` | 37241–37244 | Embolization incl. UFE |

## Files

| File | One row per | Use |
|---|---|---|
| `<ST>.csv` | **office site** (normalized street + zip, suite stripped), ranked by office services | The main seed list for the state chat |
| `<ST>_groups.csv` | **Medicare billing group** (reassignment), ranked by allocated office services | Catches doctors whose registered address is a hospital or home but who bill office work through a practice (see Sorin below) |
| `<ST>_facility.csv` | doctor billing the same codes in a **facility** (place of service F) | ASC / hospital-outpatient follow-up |
| `zip_county.csv` | zip | Lookup used for areas |

Key `<ST>.csv` columns: `area`, `county`, `site_name` (NPPES org at the address that also matches a doctor's billing group, else the most relevant-looking org there; "(billing group)" = no matching NPPES org, named from the doctors' in-state Medicare group; "(doctor)" = neither found), `nppes_orgs_at_address` (with DBAs: that's where brand names show, e.g. Brooklyn Nuclear Spect Imaging PC **dba Quantum Cardiovascular Services**), `medicare_billing_groups` (in-state first), `total_services`, `svc_*`, `top_codes`, `n_doctors`, `doctors`, `specialties`, `chain_flag` (tier C candidate from the site/org names), `chain_via_billing` (a doctor here also bills through a chain entity), `hospital_flag`, `already_listed` (address or name match in `states/**/prospects.json`, the Brooklyn list or `coordination/chains.md`; "(name)" = name match only), `data_year`.

## Method

1. Pull every row for the 5 states × 49 codes. Office rows (`Place_Of_Srvc = O`) make the main list; facility rows (`F`) go to `<ST>_facility.csv`.
2. Group office rows by the doctor's **registered practice address** (street normalized, suite/floor stripped, + 5-digit zip). Sum services by code group; list doctors and specialties.
3. Look up all NPPES organizations with a practice location in that zip and keep those at the same street address; look up each doctor's Medicare billing groups.
4. Map zip → county → board area (counties below). Anything else is `unassigned: <county>`.
5. Flag chains (USA Clinics/USA Vein/Vascular/Fibroid incl. "Professional Medical Services" and K&H entities, Metro Vein, VIP/Vein Treatment Clinic, CVR, Azura/American Access Care/Renal Focus/Fresenius, RMS Lifeline, United Vein, DaVita/VAC, Radiology Partners, Physicians Vein Clinics, Panoramic, VillageMD, Optum) and hospital/academic names. Flag sites already in our lists.
6. Billing-group view: each doctor's office services are split evenly across their in-state non-hospital groups (`allocated_office_services`); `members_office_services_unsplit` shows the full total of members.

Area counties: NY brooklyn Kings · queens Queens · manhattan New York · bronx Bronx · staten-island Richmond · long-island Nassau, Suffolk · westchester Westchester · hudson-valley Rockland, Orange, Putnam, Dutchess, Ulster, Sullivan · albany Albany, Rensselaer, Schenectady, Saratoga, Warren, Washington, Columbia, Greene · buffalo Erie, Niagara, Chautauqua · rochester Monroe, Ontario, Wayne, Livingston, Genesee, Orleans · syracuse Onondaga, Oneida, Cortland, Madison, Oswego, Cayuga. NJ north Bergen, Essex, Hudson, Passaic, Morris, Union · central Middlesex, Monmouth, Somerset, Mercer, Ocean · south Camden, Burlington, Gloucester, Atlantic, Cape May, Cumberland, Salem. PA philadelphia Philadelphia, Bucks, Chester, Delaware, Montgomery · pittsburgh Allegheny, Butler, Washington, Westmoreland, Beaver · lehigh-valley Lehigh, Northampton · harrisburg-lancaster-york Dauphin, Cumberland, Lancaster, York · scranton-wilkes-barre Lackawanna, Luzerne · erie Erie, Crawford, Warren · venango-mercer Venango, Mercer. CT one area per county (tolland-windham = both). FL miami-dade-broward · palm-beach · tampa-bay Hillsborough, Pinellas, Pasco, Polk · orlando Orange, Seminole, Osceola, Lake · jacksonville Duval, St. Johns, Clay, Nassau · fort-myers-naples Lee, Collier · sarasota-bradenton · charlotte · space-coast Brevard, Indian River · gainesville-ocala Alachua, Marion, Sumter, Citrus · tallahassee Leon, Gadsden, Wakulla, Jefferson · pensacola Escambia, Santa Rosa, Okaloosa, Walton · panama-city Bay, Gulf, Washington, Jackson, Calhoun. (The board now has upstate NY, more PA and more FL areas than the original brief, so those are assigned, not "unassigned". Polk and Lake are added to tampa-bay/orlando per the brief; the state chats list them as uncovered.)

## Limits (read before using a number)

- **Traditional Medicare fee-for-service only.** No Medicare Advantage, Medicaid or commercial claims, so volumes are far below all-payer tools like AcuityMD (often 1/3 to 2/3).
- **Rows under 11 beneficiaries are suppressed** by CMS: small doctors and rare codes vanish entirely.
- **The address is where the doctor is registered, not where the procedure was done.** A doctor registered at a hospital or home address who works in an office lab shows up at the wrong site (Sorin, below). A doctor working at several office sites has all volume at one address. Use `<ST>_groups.csv` to cross-check.
- **Professional claims only.** POS "O" = office (the OBL is the place); "F" = facility (hospital outpatient or ASC; the file doesn't separate them).
- The C-codes are facility codes and never appear here.
- NPPES zip lookups return at most ~1,200 organizations per zip; a few dense zips may miss the org at an address. Names are as registered; brand names are in DBAs or not public. Hospital and chain flags are pattern-based: verify.
- Billing groups come from the current (2026-12) reassignment file, not 2024: a doctor may have moved.

## Brooklyn validation

AcuityMD 2024 peripheral counts were given for comparison only (not stored here).

| Site | AcuityMD 2024 | Medicare 2024, address view (`NY.csv`) | Medicare 2024, billing-group view (`NY_groups.csv`, unsplit) | Note |
|---|---:|---:|---:|---|
| Sorin Medical, 8718 Bay Pkwy 11214 | 1,411 | 169 (1 cardiologist registered there) | 853 (6 cardiologists/vascular) | Most Sorin interventionalists register Manhattan hospital addresses, so the address view misses them. Group view is the better match. |
| American Access Care, 577 Prospect Ave 11215 | 424 | 109 dialysis (named "Kidney Care of Brooklyn and Queens", Azura via billing) | part of AAC group 4,835 (all NY sites) | AAC's main Brooklyn volume is at 960 40th St (1,128). |
| Quantum Cardiovascular / Brooklyn Nuclear Spect Imaging, 81 Willoughby St 11201 | 310 | not at 81 Willoughby | — | NPPES confirms the org at 81 Willoughby (dba Quantum Cardiovascular Services, NPI 1942347794), but no doctor billing these codes is registered there; a second record at 8616 Jamaica Ave, Queens shows 42 vein (one PA). Mostly missed. |
| Park Slope Cardiology, 348 13th St | 298 | 53 PAD at 370 9th St (1 doctor) | 53 | Registered at its other address; most volume not visible (suppression / other registered addresses). |
| New York Vascular Medicine, 3049 Ocean Pkwy | 250 | 459 (353 PAD + 106 vein; 2 doctors) | 353 | Medicare is *higher*: the 3049 building includes a second vascular surgeon (Bezuevsky) and Dr. Pukin also bills at Medex (Queens). |
| Sinai Diagnostics & IR, 2560 Ocean Ave | 135 | 34 vein | 328 | One radiologist (I. Ahmad, 294) is in 20 groups, so the unsplit figure overstates. |
| Goldberg & Pellegrini, 2051 Flatbush Ave | 107 | not found | — | No G&P member bills these codes. The same address hosts **Complete Heart and Vascular Care PC** (billing group 307 unsplit: Drs. Fox and Shah, both registered elsewhere). Likely the source of the AcuityMD count. |

**Takeaway:** the address view finds sites but underweights practices whose doctors register elsewhere; the billing-group view recovers some (Sorin, Complete Heart & Vascular). State chats should read both files, use the ranks as a starting order, not as volumes, and verify every site.

## Areas ranked by total office volume (2024, address view)

### NY

| Area | Office sites | Office services | PAD | C-codes | Vein | Dialysis | Embo | Top site |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| long-island | 41 | 5,731 | 1,326 | 0 | 1,957 | 2,250 | 198 | Optum Medical Care, P.c. (Lake Success, 758) |
| brooklyn | 25 | 5,650 | 1,561 | 0 | 1,351 | 2,738 | 0 | American Access Care Physician PLLC (Brooklyn, 1,128) |
| manhattan | 34 | 4,681 | 858 | 0 | 1,632 | 1,533 | 658 | Daniel Bodmer (doctor) (New York, 514) |
| staten-island | 6 | 1,480 | 297 | 0 | 45 | 1,138 | 0 | Island Nephrology Services, PC (Staten Island, 1,015) |
| westchester | 13 | 1,440 | 180 | 0 | 319 | 890 | 51 | Raisa Katz (doctor) (Mt. Kisco, 848) |
| bronx | 11 | 1,434 | 419 | 0 | 347 | 668 | 0 | Alpha Diagnostics Management Inc. (Bronx, 597) |
| hudson-valley | 5 | 1,177 | 237 | 0 | 205 | 735 | 0 | Rockland Thoracic & Vascular Associates, PC (Pomona, 457) |
| queens | 12 | 786 | 68 | 0 | 365 | 285 | 68 | Radiology Associates Of Main Street PC (Flushing, 150) |
| buffalo | 6 | 690 | 15 | 0 | 505 | 106 | 64 | Erie County Medical Center Corporation (Buffalo, 303) |
| albany | 6 | 424 | 331 | 0 | 68 | 25 | 0 | Community Care Physicians, PLLC (Latham, 331) |
| syracuse | 3 | 279 | 0 | 0 | 122 | 0 | 157 | Associated Medical Professionals Of Ny, PLLC (Syracuse, 157) |
| rochester | 2 | 101 | 0 | 0 | 44 | 57 | 0 | Radiologists Of Univ Of Rochester (Rochester, 86) |
| unassigned: Delaware | 1 | 36 | 0 | 0 | 36 | 0 | 0 | Schweiger Dermatology Pllc (billing group) (Walton, 36) |
| unassigned: Clinton | 1 | 35 | 13 | 0 | 0 | 22 | 0 | Afterhours Imaging, LLC (Plattsburgh, 35) |
| unassigned: Tompkins | 1 | 15 | 0 | 0 | 15 | 0 | 0 | Drs Ferrer And Monaghan Vein And Aesthetic Center LLP (Ithaca, 15) |

### NJ

| Area | Office sites | Office services | PAD | C-codes | Vein | Dialysis | Embo | Top site |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| north-jersey | 39 | 5,053 | 1,665 | 0 | 1,164 | 2,183 | 41 | Center For Vein Restoration NJ LLC (Hackensack, 638) |
| central-jersey | 25 | 3,740 | 1,659 | 0 | 1,796 | 132 | 153 | Fructus Medical LLC (New Brunswick, 865) |
| south-jersey | 13 | 2,779 | 1,085 | 0 | 888 | 806 | 0 | Pulse Vascular, LLC (Vineland, 783) |
| unassigned: Hunterdon | 3 | 238 | 51 | 0 | 187 | 0 | 0 | Hunterdon Medical Center (Flemington, 101) |
| unassigned: Warren | 2 | 119 | 0 | 0 | 89 | 30 | 0 | The Radiology Group Of New Jersey Llc (billing group) (Hackettstown, 93) |

### PA

| Area | Office sites | Office services | PAD | C-codes | Vein | Dialysis | Embo | Top site |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| harrisburg-lancaster-york | 8 | 1,062 | 52 | 0 | 1,010 | 0 | 0 | Physicians Vein Clinics Of Pennsylvania PLLC (Lancaster, 487) |
| pittsburgh | 4 | 917 | 0 | 0 | 656 | 261 | 0 | Vein Institute Of Pittsburgh, LLC (Warrendale, 595) |
| philadelphia | 18 | 684 | 75 | 0 | 609 | 0 | 0 | Bucks Vein & Body LLC (Quakertown, 99) |
| scranton-wilkes-barre | 1 | 140 | 0 | 0 | 0 | 140 | 0 | Vision Imaging Of Kingston LLC (Kingston, 140) |
| lehigh-valley | 3 | 102 | 0 | 0 | 82 | 20 | 0 | Lehigh Valley Physician Group (Allentown, 57) |
| erie | 2 | 38 | 0 | 0 | 38 | 0 | 0 | Allegheny Health Network Home Medical Equipment LLC (Erie, 22) |
| unassigned: Cambria | 1 | 123 | 123 | 0 | 0 | 0 | 0 | Johnstown Ambulatory Services PLLC (Johnstown, 123) |
| unassigned: Columbia | 1 | 107 | 0 | 0 | 107 | 0 | 0 | Nepa Vascular Institute LLC (Berwick, 107) |
| unassigned: Blair | 2 | 105 | 56 | 0 | 49 | 0 | 0 | Central Pa Cardiology Llc (billing group) (Altoona, 82) |
| unassigned: Centre | 2 | 43 | 0 | 0 | 43 | 0 | 0 | Broad Street Professional Medical Services Llc (billing group) (State College, 27) |
| unassigned: Lycoming | 1 | 31 | 0 | 0 | 31 | 0 | 0 | Susquehanna Valley Vein Center, LLC (Williamsport, 31) |
| unassigned: Indiana | 1 | 26 | 0 | 0 | 26 | 0 | 0 | Indiana Regional Medical Center (Indiana, 26) |
| unassigned: Berks | 1 | 24 | 0 | 0 | 24 | 0 | 0 | Berks Cardiologists Ltd (Wyomissing, 24) |
| unassigned: Somerset | 1 | 24 | 0 | 0 | 24 | 0 | 0 | Pennsylvania Radiology Associates PC (Windber, 24) |

### CT

| Area | Office sites | Office services | PAD | C-codes | Vein | Dialysis | Embo | Top site |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| fairfield | 13 | 1,637 | 97 | 0 | 825 | 715 | 0 | Health Complex Medical LLC (Fairfield, 484) |
| hartford | 9 | 908 | 57 | 0 | 269 | 582 | 0 | Hartford Healthcare Medical Group, Inc (Hartford, 437) |
| litchfield | 1 | 381 | 42 | 0 | 159 | 180 | 0 | Southern Connecticut Vascular Center Llc (billing group) (Watertown, 381) |
| new-haven | 7 | 364 | 19 | 0 | 229 | 116 | 0 | Medical Oncology & Hematology PC (New Haven, 135) |
| middlesex | 2 | 233 | 32 | 0 | 201 | 0 | 0 | Rhode Island Vascular Center, Llc (billing group) (Old Saybrook, 142) |
| new-london | 3 | 107 | 15 | 0 | 75 | 17 | 0 | Rhode Island Vascular Center, Llc (billing group) (New London, 53) |
| tolland-windham | 1 | 105 | 0 | 0 | 105 | 0 | 0 | Nes Medical Services Of Northern Connecticut, P.c. (Putnam, 105) |

### FL

| Area | Office sites | Office services | PAD | C-codes | Vein | Dialysis | Embo | Top site |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| tampa-bay | 43 | 6,594 | 2,015 | 0 | 3,293 | 1,286 | 0 | Carrollwood Diagnostic Imaging (Tampa, 820) |
| orlando | 33 | 4,744 | 1,312 | 0 | 2,635 | 797 | 0 | Orlando Heart & Vascular Center LLC (Orlando, 731) |
| palm-beach | 30 | 3,622 | 820 | 0 | 2,720 | 21 | 61 | Tenet Florida Physician Services Llc (billing group) (Delray Beach, 711) |
| miami-dade-broward | 27 | 3,606 | 1,994 | 0 | 1,466 | 81 | 65 | Efrain Camara Medical Centerinc. (Hialeah, 802) |
| gainesville-ocala | 23 | 2,951 | 582 | 0 | 1,181 | 1,188 | 0 | Lake Medical Imaging And Breast Center At The Villages LLC (The Villages, 1,034) |
| jacksonville | 21 | 2,335 | 527 | 0 | 1,276 | 470 | 62 | University Of Florida Jacksonville Physicians, Inc (Jacksonville, 392) |
| sarasota-bradenton | 16 | 2,070 | 459 | 0 | 1,383 | 228 | 0 | Obl Uvc Medical PLLC (University Park, 518) |
| space-coast | 15 | 2,049 | 395 | 0 | 1,315 | 237 | 102 | Viera Heart And Vascular Clinic Llc (billing group) (Melbourne, 467) |
| fort-myers-naples | 13 | 1,824 | 170 | 0 | 1,356 | 270 | 28 | Vein Specialists At Royal Palm Square Inc (Fort Myers, 731) |
| charlotte | 4 | 1,229 | 101 | 0 | 1,128 | 0 | 0 | Douglas H Joyce DO PA (Punta Gorda, 990) |
| pensacola | 7 | 1,040 | 254 | 0 | 718 | 68 | 0 | Pensacola Nephrology, PA (Pensacola, 589) |
| panama-city | 4 | 570 | 18 | 0 | 407 | 0 | 145 | Vascular Associates LLC (Panama City, 315) |
| tallahassee | 3 | 170 | 0 | 0 | 142 | 28 | 0 | Tallahassee Memorial Healthcare Inc (Tallahassee, 114) |
| unassigned: Volusia | 4 | 799 | 0 | 0 | 276 | 523 | 0 | Volusia-flagler Vascular Center Llc (billing group) (Daytona Beach, 523) |
| unassigned: Highlands | 1 | 760 | 0 | 0 | 760 | 0 | 0 | Florida Lakes Surgical Pllc (billing group) (Sebring, 760) |
| unassigned: St. Lucie | 1 | 503 | 0 | 0 | 503 | 0 | 0 | Surgical Specialists Of Central Florida Inc (billing group) (Port Saint Lucie, 503) |
| unassigned: Hernando | 3 | 223 | 113 | 0 | 110 | 0 | 0 | St Luke Heart Institute Inc (Brooksville, 134) |
| unassigned: Putnam | 2 | 136 | 136 | 0 | 0 | 0 | 0 | Ansaarie Cardiac & Endovascular Center Of Excellence (East Palatka, 93) |
| unassigned: Flagler | 1 | 96 | 0 | 0 | 96 | 0 | 0 | Vein Treatment Center Of Palm Coast P A (Palm Coast, 96) |
| unassigned: Martin | 1 | 93 | 93 | 0 | 0 | 0 | 0 | Symmetry Vascular Center, Inc. (Stuart, 93) |
| unassigned: Monroe | 1 | 79 | 0 | 0 | 79 | 0 | 0 | Southernmost Surgery And Veins LLC (Key West, 79) |
| unassigned: Baker | 1 | 17 | 0 | 0 | 17 | 0 | 0 | Baker County Medical Services, Inc (Macclenny, 17) |


## Unassigned clusters (possible new areas)

The NY Capital Region, Western NY, Hudson Valley, FL North Central and Southwest Gulf, and PA Harrisburg areas the brief expected are already on the board and are assigned above. What is left:

| Cluster | Counties | Office sites | Office services | Lead |
|---|---|---:|---:|---|
| FL Treasure Coast | St. Lucie, Martin | 2 | 596 | Surgical Specialists of Central Florida (Port St. Lucie, 503 vein); Symmetry Vascular Center (Stuart, 93 PAD) |
| FL Volusia / Flagler (Daytona) | Volusia, Flagler | 5 | 895 | Volusia-Flagler Vascular Center (523 dialysis) |
| FL Highlands (Sebring) | Highlands | 1 | 760 | Florida Lakes Surgical (760 vein) |
| PA Central (Johnstown / Altoona / State College) | Cambria, Blair, Centre, Indiana, Somerset | 7 | 321 | Johnstown Ambulatory Services (123 PAD); Central PA Cardiology (Altoona) |
| FL Hernando / Putnam | Hernando, Putnam | 5 | 359 | St Luke Heart Institute (Brooksville); Ansaarie Cardiac & Endovascular (East Palatka, 136 PAD) |
| NJ Hunterdon / Warren | Hunterdon, Warren | 5 | 357 | mostly Hunterdon Medical Center (hospital) and a radiology group |
| PA Northeast-central | Columbia, Lycoming | 2 | 138 | NEPA Vascular Institute (Berwick, 107 vein) |
| FL Keys | Monroe | 1 | 79 | Southernmost Surgery and Veins |
| NY North Country / Southern Tier | Clinton, Delaware, Tompkins | 3 | 86 | small |
