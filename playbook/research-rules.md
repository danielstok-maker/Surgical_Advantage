# Research rules

## Good sources
- NPI registry (npiregistry.cms.hhs.gov) and NPI lookup sites: names, addresses, authorized officials.
- State health department facility listings (NY: NYS DOH; NJ: DOH licensed facilities; PA: DOH ASC list; CT: DPH licensing; FL: AHCA FloridaHealthFinder).
- CMS Care Compare / Medicare-certified ASC lists. **Best open/closed check:** the CMS Provider of Services (POS) ASC file on data.cms.gov, which has certification and termination dates and the accreditor for every ASC.
- **Medicare certification:** the CMS Provider of Services (POS) ASC file and Care Compare data on data.cms.gov (open/closed, certification dates, accreditor named). The 2024 Medicare billing-by-provider data on data.cms.gov confirms in-office vein, PAD and dialysis-access work.
- **State licensure:** NY profiles.health.ny.gov; NJ DOH ASC list (healthapps.nj.gov / nj.gov); PA DOH monthly "Surveys Posted" lists (apps.health.pa.gov/surveyspostedDAAC/DAAC-SurveysPosted_YYYYMM.aspx; an ASC listed as surveyed holds a current licence) and www.pa.gov; CT eLicense / portal.ct.gov rosters; PA DOH licensed-ASC list on PASDA (DepHealth map service, layer "DOH Ambulatory Surgery Centers", public; gives each ASC's website, which often shows the owner); FL AHCA FloridaHealthFinder (ownership %).
- **Not used (terms of use forbid commercial or automated use):** IAC, QuadA and AAAHC directories. Joint Commission refuses automated requests. A practice's own claim of accreditation on its website may be quoted with that site as the source.
- The practice's own website. Directory sites (Zocdoc, WebMD, CareListings) are fine for cross-checks.
- **Website for every facility (since 2026-12-11):** record the official site in `website` (location page for chain/hospital sites). Confirm it's the right practice (name, address or phone match). If none exists, write "None found"; never guess a URL or use a directory page.

All the sites above are allowed in the `Surgical_Advantage` cloud environment (also NJ healthapps.nj.gov, PA www.health.pa.gov, CT www.elicense.ct.gov / portal.ct.gov). Some (e.g. health.ny.gov, sais.health.pa.gov) refuse automated requests themselves; use search there.

## Rules
0. **Respect each site's terms.** If a site's terms forbid commercial, marketing or automated use, don't use it, not even to verify. IAC, QuadA and AAAHC were dropped on 2026-12-11 for that reason. Public government data (CMS, NPI, state licensing) is fine.
1. **No guessed emails.** Only an address published by the facility. Otherwise "Not public – use web form / call".
2. **List every source** for each facility (bare domains/paths are fine).
3. **When sources disagree**, give the best-supported value and the alternate ("alt. (718) …").
4. **Mark uncertainty** plainly: "verify", "address from search snippet only", "STATUS UNCERTAIN – one listing marks it CLOSED".
5. **Named contacts**: only people a public source names, with their role. If none, "Administrator (not public)".
6. **Chains**: identify the parent company (e.g. USA Clinics Group, Azura Vascular Care) and check `coordination/chains.md`.
7. **No outreach.** Don't fill in contact forms, call or email anyone.
