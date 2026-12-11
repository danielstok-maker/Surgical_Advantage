# Research rules

## Good sources
- NPI registry (npiregistry.cms.hhs.gov) and NPI lookup sites: names, addresses, authorized officials.
- State health department facility listings (NY: NYS DOH; NJ: DOH licensed facilities; PA: DOH ASC list; CT: DPH licensing; FL: AHCA FloridaHealthFinder).
- CMS Care Compare / Medicare-certified ASC lists. **Best open/closed check:** the CMS Provider of Services (POS) ASC file on data.cms.gov, which has certification and termination dates and the accreditor for every ASC.
- Accreditation directories, the best way to **find** ASCs and OBLs in an area (search by state/ZIP, then check each hit):
  - **QuadA** (quada.org): "Find a facility". Accredits many office-based surgery suites and OBLs.
  - **AAAHC** (www.aaahc.org): accredited ASCs and office-based practices.
  - **Joint Commission** (www.jointcommission.org, formerly qualitycheck.org): accredited ASCs and office-based surgery.
  - **Medicare Care Compare** (www.medicare.gov/care-compare): Medicare-certified ASCs.
- The practice's own website. Directory sites (Zocdoc, WebMD, CareListings) are fine for cross-checks.

Directory search pages that need JavaScript (QuadA, AAAHC, Care Compare) work with the pre-installed Playwright Chromium (`require('playwright')`, `chromium.launch()`); for Medicare-certified ASCs the same data is on data.cms.gov. Joint Commission refuses automated requests.

All the sites above are allowed in the `Surgical_Advantage` cloud environment (also NJ healthapps.nj.gov, PA www.health.pa.gov, CT www.elicense.ct.gov / portal.ct.gov). Some (e.g. health.ny.gov, sais.health.pa.gov) refuse automated requests themselves; use search there.

## Rules
0. **Respect each site's terms.** If a directory says its list may not be used for marketing or solicitation (IAC's locator says this), don't use it to find prospects. IAC was dropped as a source on 2026-12-11 for that reason.
1. **No guessed emails.** Only an address published by the facility. Otherwise "Not public – use web form / call".
2. **List every source** for each facility (bare domains/paths are fine).
3. **When sources disagree**, give the best-supported value and the alternate ("alt. (718) …").
4. **Mark uncertainty** plainly: "verify", "address from search snippet only", "STATUS UNCERTAIN – one listing marks it CLOSED".
5. **Named contacts**: only people a public source names, with their role. If none, "Administrator (not public)".
6. **Chains**: identify the parent company (e.g. USA Clinics Group, Azura Vascular Care) and check `coordination/chains.md`.
7. **No outreach.** Don't fill in contact forms, call or email anyone.
