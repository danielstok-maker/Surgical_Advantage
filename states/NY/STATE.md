# New York (NY)

Owned by the **NY state chat**. Only that chat edits this folder (helpers write their own area folders inside it).

## Areas

| Area | Folder | Status | Notes |
|---|---|---|---|
| Brooklyn | `brooklyn` | Done | 25 prospects (A 8, B 12, C 5). Searched 2026-12-10. #8 Vascular Institute of NY may be closed. Chains already logged in coordination/chains.md. |
| Queens | `queens` | Done | 20 prospects (A 6, B 9, C 5), list only, no drafts. Searched 2026-12-11. Thin on independent OBLs (most vascular/IR is hospital-based). Top leads: Medex DTC (Forest Hills), Heart Vein NYC (Flushing), NY Heart & Vascular Care (Ozone Park). Status uncertain: #3 Flushing Vascular Center, #12 Queens Surgical Center. |
| Manhattan | `manhattan` | Not started |  |
| Bronx | `bronx` | Not started |  |
| Staten Island | `staten-island` | Not started |  |
| Long Island (Nassau & Suffolk) | `long-island` | Not started |  |
| Westchester | `westchester` | Not started |  |

Status values: Not started · Searching · Done · Verifying (calls under way) · Paused.
To add an area: add a row here, then `/area-search NY <folder>`.

Next suggested: Manhattan, then Long Island.

## Where to look
NYS DOH facility listings (profiles.health.ny.gov), NPI registry, CMS ASC list.

## State notes
_Anything specific to New York: towns to include or skip, local chains, what's working._
- Multi-site practices go in the area of their main office. Queens offices of practices pitched in Brooklyn were left off the Queens list: American Endovascular / Queens Endovascular (30-30 Northern Blvd Ste 501, LIC; one listing says closed), Astra Vein (30-71 Steinway St, Astoria), Premier Vascular NY (37-12 92nd St, Jackson Heights), Chinatown Cardiology (42-35 Main St Ste 3M, Flushing; peripheral lab there unconfirmed).
- For Manhattan: Heart Vein NYC (727 6th Ave) is already on the Queens list, so don't list it again. Gramercy Surgery Center (main site 380 2nd Ave; Queens site 59-25 Kissena Blvd, Flushing) was left out of Queens so Manhattan can list it once. Vein & Knee Pain Vascular Group (Dr. Amir Salem) is mostly listed in Manhattan.
- Park Slope Vein & Vascular (Dr. Anjan Rau, Brooklyn-based) is not on the Brooklyn list. It could be added to Brooklyn later.
- Network blocks profiles.health.ny.gov, opengovny.com and health.ny.gov, so state-record details came from search snippets. A verify pass with those sites allowed would confirm ASC statuses.

## Handoff to main
_Items for the main chat: new chains (name + parent company + areas), questions, decisions needed. The main chat clears them after `/sync-main`._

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
