# Florida (FL)

Owned by the **FL state chat**. Only that chat edits this folder (helpers write their own area folders inside it).

## Areas

| Area | Folder | Status | Notes |
|---|---|---|---|
| Miami-Dade & Broward | `miami-dade-broward` | Done | 27 (A 9 · B 10 · C 8), 2026-12-11. Prospect list only (email drafts paused). Phones/addresses from search snippets: verify before use. |
| Palm Beach | `palm-beach` | Searching | Skip Palm Vascular Centers and South Florida Vascular Associates (Boynton Beach): already in Miami-Dade & Broward. |
| Tampa Bay | `tampa-bay` | Done | 35 (A 12 · B 13 · C 10), 2026-12-11. Hillsborough, Pinellas, Pasco. ASCs from AHCA licence profiles (ownership %), practices from NPI. Practice-site details marked "verify". |
| Orlando | `orlando` | Searching |  |
| Jacksonville | `jacksonville` | Not started |  |

Status values: Not started · Searching · Done · Verifying (calls under way) · Paused.
To add an area: add a row here, then `/area-search FL <folder>`.

Next suggested: Jacksonville (Palm Beach and Orlando searching).

### Tampa Bay: top leads
1. Clearwater Cardiovascular Consultants + Cardiovascular ASC (455 Pinellas St, Clearwater): ASC 100% owned by the cardiology group (AHCA); PAD angioplasty/stent/atherectomy. Kevin Mair, CEO. Joined Cardiovascular Logistics (Lee Equity) 2023.
2. The Vein & Vascular Institute of Tampa Bay (2809 W Waters Ave + Riverview, Spring Hill/New Port Richey): largest independent vascular-surgery group found. Dr. Thomas Kerr.
3. Bay Area Heart Center + Bay Area Heart Surgery Center (St. Petersburg): physician-owned ASC. Sandra Collier, administrator. Check independence (a BayCare NPI shares its address).
4. Vein911 (Dr. Chris Pittman, IR; Tampa, Wesley Chapel, Largo): independent multi-site vein group.
5. Premier Heart & Vascular Center (Zephyrhills, Wesley Chapel): peripheral intervention; owns a cardiac ASC in Lakeland.
Best tier B: Legacy Surgery Center (Tampa), being built as an endovascular/cardiovascular ASC with Compass Surgical Partners. West Bay Surgery Center (Largo) is 46% owned by "TB Vascular ASC LLC": check vascular case mix.

Doubtful: Habana ASC (same building as USA Vein Clinics Tampa, Miami phone; may be USA Clinics Group); Heart & Rhythm Institute of Trinity, Tampa Bay Surgery Center (licence "IN REVIEW") with no recent AHCA volume; Bay Surgical Specialists may be HCA-employed; Tampa Cardiovascular Associates address/phone unconfirmed; conflicting phones at Pinellas Vascular, Tampa Heart & Vascular, Vein911, FKP Tampa.

### Miami-Dade & Broward: top leads
1. South Florida Vascular Associates (Coconut Creek/Plantation): Dr. William Julien, IR; OEIS co-founder; 3 office endovascular suites, heavy embolics.
2. Palm Vascular Centers (Miami Beach, Coral Gables, Fort Lauderdale + Palm Beach sites): independent multi-site OBL group; one agreement covers all.
3. MyCardiologist (South Miami): independent cardiology OBL + new cardiology-only ASC in Miami Lakes.
4. Miami Vein Center (Dr. Jose Almeida): check independence given UM affiliation.
5. Vascular & Interventional Specialists (Kendall): Dr. Oscar Sosa, office-based IR since 2005.

Doubtful: two similarly named Coral Gables surgery centers (confirm separate); Hallandale Outpatient Surgical Center change of ownership 12/3/2024; Cypress Creek, Coral Gables Surgery Center and Azura Miami marked STATUS UNCERTAIN; Florida Endovascular and Interventional may be hospital-contracted only; Surgery Center of Miami (Hialeah) likely tied to Palmetto Surgery Center; several conflicting or missing phones.

## Where to look
AHCA FloridaHealthFinder (floridahealthfinder.gov), NPI registry, CMS ASC list. Large state: expect many chain (tier C) vein clinics.

## State notes
_Anything specific to Florida: towns to include or skip, local chains, what's working._

- The helper's network could not reach floridahealthfinder.gov, the NPI registry, data.cms.gov or practice sites; Miami-Dade & Broward data came from search snippets. A verification pass is worthwhile if those hosts are allowed later.
- Hospital-owned ASCs (Baptist, Memorial, Cleveland Clinic, HCA, UHealth) were left out rather than listed as tier C.

## Handoff to main
_Items for the main chat: new chains (name + parent company + areas), questions, decisions needed. The main chat clears them after `/sync-main`._

**From Miami-Dade & Broward (2026-12-11):** Handled by main on 2026-12-11 (chains logged; registry access question passed to the user).
- Logged chains, new FL sites: **USA Clinics Group**: Doral, North Miami, SW Miami/Kendall, Hialeah, Hallandale Beach, Tamarac. **Azura Vascular Care**: Miami (9200 S Dadeland Blvd; status uncertain).
- Logged chains not found in this area: Center for Vein Restoration, Metro Vein Centers, Vein Treatment Clinic.
- New chains to log:
  - **Gastro Health** (Miami HQ; owned by OMERS since 2021): Gastrointestinal Center of Hialeah, and many South FL endoscopy centers.
  - **Surgery Partners** (National Surgery Center Holdings): The Surgery Center at Doral; Coral Gables Surgery Center (2645 Douglas Rd).
  - **Radiology Partners**: Miami Vascular Specialists.
  - **AmSurg**: Weston Outpatient Surgical Center (older source).
  - **USPI**: The Surgery Center of Fort Lauderdale (Lauderdale Lakes).
  - **SurgCenter Development**: development partner of Miami Surgical Suites; majority physician-owned, so kept as tier B.
- Independent multi-site groups (not chains) worth noting: **Palm Vascular Centers** and **South Florida Vascular Associates**, both with Palm Beach County sites.
- Question: can the FL environment allow floridahealthfinder.gov, npiregistry.cms.hhs.gov and data.cms.gov so helpers can verify against primary sources?

**From Tampa Bay (2026-12-11):**
- New chains to log:
  - **United Vein & Vascular Centers** (Amulet Capital Partners): Tampa HQ, ~8–9 Tampa Bay clinics, 7 other states; central line (800) 991-6117. Corporate pitch candidate.
  - **Physician Partners of America** (Tampa HQ): Armenia, Sun City Center, West Park ASCs.
  - **Solara Surgical Partners / HealthNet**: New Tampa SC, two Wiregrass Ranch centres.
  - **SCA Health (Optum)**: Smart Care, Tampa Bay SC Midtown, West Coast Endoscopy.
  - **EyeCare Partners**: Largo ASC, St. Pete Eye SC (also seen: Eye Health America, Medivision).
  - **Panoramic Health / Florida Kidney Physicians**: FKP Tampa ASC (Brandon), dialysis-access ASC opened 2024.
  - **Compass Surgical Partners** (management/development partner): Legacy SC, Skyway SC; physician-owned, kept tier B.
  - **Cardiovascular Logistics** (Lee Equity): Clearwater Cardiovascular Consultants (kept tier A; group still owns its ASC).
- Logged chains with Tampa Bay sites: **USPI** (15+ centres; AHCA also names National Surgery Center Holdings on several, which chains.md files under Surgery Partners: parent ambiguous), **AmSurg** (Tampa Bay Endoscopy Center), **USA Clinics Group** (Tampa 4726 N Habana, Pinellas Park), **SurgCenter Development** (Westchase SC, tier B). No CVR or Azura sites found.
- Hospital-owned ASCs left out: BayCare, AdventHealth, TGH, HCA Surgicare, Florida Medical Clinic (now Orlando Health).
