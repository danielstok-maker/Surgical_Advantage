# Pennsylvania (PA)

Owned by the **PA state chat**. Only that chat edits this folder (helpers write their own area folders inside it).

## Areas

| Area | Folder | Status | Notes |
|---|---|---|---|
| Philadelphia & suburbs | `philadelphia` | Done | 31 (A 12, B 11, C 8). Philadelphia + Bucks, Montgomery, Delaware, Chester. 2026-12-11 |
| Pittsburgh | `pittsburgh` | Done | 30 (A 11, B 13, C 6). Allegheny + Butler, Washington, Westmoreland, Beaver. Independent vascular is thin: most A are small vein offices. 2026-12-11 |
| Lehigh Valley | `lehigh-valley` | Searching |  |

Status values: Not started · Searching · Done · Verifying (calls under way) · Paused.
To add an area: add a row here, then `/area-search PA <folder>`.

Next suggested: Lehigh Valley (searching).

## Where to look
PA DOH ambulatory surgical facility list, NPI registry, CMS ASC list.

## State notes
- Sources that work here: NPI registry API, data.cms.gov ASC list, IAC vein-center list. Care Compare, AAAHC, QuadA and Joint Commission search pages need a browser or block automated requests (JC 403); apps.health.pa.gov is blocked by the proxy, so **PA state licensure is not yet checked** for any area.
- Dr. James McGuckin's network (Peripheral Vascular Institute / Main Line Vascular Institute / Vascular Access Centers, HQ Philadelphia) is listed once as tier A under Philadelphia; its other sites (e.g. Cranberry) are tier C pointing back to it.
- Precision Vein Care (Lansdale, also Bethlehem) is listed under Philadelphia; Lehigh Valley skips it.

### Philadelphia & suburbs: top leads
1. Atlas Cardiovascular Care / Vascular Surgical Specialists (West Chester): vascular group with its own ASC, IAC-accredited. (610) 430-8272.
2. Peripheral Vascular Institute / Main Line Vascular Institute (Dr. James McGuckin): IR-led PAD and dialysis access, 4220 Market St and King of Prussia; founder of the ~21-site Vascular Access Centers network.
3. BMMSA Heart & Vascular Center of the Main Line (Bryn Mawr): independent multi-specialty group's cardiovascular ASC; CEO Joe DeSilva (peripheral work unconfirmed).
4. Metro Vascular Center (235 N Broad St): independent nephrology group's dialysis-access ASC; administrator Jennifer Maximenko.
5. Mid-Atlantic Vein & Vascular Institute (5600 Chestnut St): Dr. Haytham Albizem, registered ASC.

Doubtful: Philadelphia Surgi Center (STATUS UNCERTAIN: MapQuest closed, still on CMS list); Grant Surgicenter (one listing says closed); stale NPI records for Artery and Vein Institute, Center for Advanced Vein Therapy, Vincera, Turks Head; Cardiology Consultants of Philadelphia left out pending ownership check ("Penn Medicine CCP" NPI); Pennsylvania Phlebology Group (Exton) left out, Oak Brook IL mailing address suggests a chain.

### Pittsburgh: top leads
1. Greater Pittsburgh Vascular Associates / Jefferson Cardiology Association (Jefferson Hills; Dr. Gennady Geskin, President/owner): office-based peripheral cath lab plus Greater Pittsburgh Surgery ASC and US Cardio Washington ASC, ~7 sites. Strongest lead.
2. TMA Vascular Access Center (Bridgeville; Dr. Pradip Teredesai): independent nephrology group's AAAHC-accredited, Medicare-certified dialysis-access ASC.
3. Pittsburgh Vein Center (Monroeville; Dr. Mario Plaza-Ponte): independent vein office.
4. Vein Institute of Pittsburgh (Warrendale; Dr. Terrance Krysinski): independent vein practice.
5. Wallace Vascular / Integrated Vascular & IR Associates (Cranberry): shares 51 Dutilh Rd Ste 100 with Vascular Access Centers and GPS Cranberry ASC; check ownership before pitching.

Doubtful: Happel Laser & Vein (STATUS UNCERTAIN: physician reportedly died 2020, NPI active); Vein Institute's Robinson site listed closed; Vista Veins and Vein Wellness Clinic NPI-only; Dr. Drnovsek (Vein Specialists of Pittsburgh) may now be AHN-employed; Pittsburgh Cardiac & Vascular, peripheral work unconfirmed; Tri-State Surgery Center may be tied to Washington Health System/WVU Medicine; Gamma, Southwestern ASC, Pittsburgh Orthopaedic Surgical Suites ownership unknown; Benbrook open/closed conflict (still AAAHC-accredited). Sources: AAAHC search worked for this area; the IAC and QuadA locators were blocked by the permission system and not checked.

## Handoff to main
_Items for the main chat: new chains (name + parent company + areas), questions, decisions needed. The main chat clears them after `/sync-main`._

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
- **Vascular Access Centers (McGuckin)**: second area, Vascular Access Center of Pittsburgh, 51 Dutilh Rd Ste 100, Cranberry (tier C, main entry under Philadelphia).
- New chains:
  - **Allegheny Health Network (Highmark Health)**: 8 ASCs: Bethel Park, Monroeville, Wexford, North Fayette, Greensburg (endoscopy), Homestead (Waterfront), Sewickley (Edgeworth Commons), Monaca (Beaver Valley). AHN took over Heritage Valley Health System 2026-07-01. Tier C.
  - **UPMC**: UPMC East Side Surgery Center. Tier C.
  - **Independence Health System**: Surgery Center at Benbrook, Butler (JV with local doctors). Tier C.
  - Unknown out-of-state operator behind Pittsburgh North Surgical Center (GPS Cranberry LLC; NPI mailing address Deerfield, IL). Kept tier B, verify.
