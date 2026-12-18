# Surgical Advantage CRM (prototype)

The sales CRM: the first section of the app that will later also hold the catalog and invoice/savings sections (still in Base44 for now). Owned by the CRM chat; it only **reads** `states/` and `coordination/`.

## Open it
- `dashboard/index.html` in a browser (Chrome/Edge/Firefox), or serve the folder: `cd dashboard && python3 -m http.server` → http://localhost:8000
- No build step, no server, no logins yet. "Viewing as" (top right) switches between the team (Yaakov, Daniel, Avi, all Admins; no Reps yet) and one generic "Rep view" (the current person's accounts with the Rep role's permissions, no admin pages). Owner choices are exactly those three, or unselected (the default).
- Where rep edits (stage, owner, notes, activity…) are saved:
  - **On the claude.ai link:** in the page's shared store, one document per record, live for the whole team. Moving to AWS or Google later means reading those same records.
  - **Opened from the repo:** in this browser only (Data & import → Export / Restore to move them).
- Prices and invoices (step 3b) are stored in the app's data, **never in git**.

## Refresh the research data
```bash
python3 dashboard/tools/import_research.py     # needs openpyxl (Brooklyn .xlsx); optional: pip install zipcodes (map pins)
```
Writes `dashboard/data/research.json` (+ `research.js`, the same data for opening from disk) and updates `dashboard/data/id_map.json`. Then open the app: a banner offers "Import latest" with a preview of new and changed facilities. Rep fields are never overwritten, because they're stored separately and keyed by permanent ID.

## Permanent IDs
| Prefix | Entity | Notes |
|---|---|---|
| `SA-00001` | Account | The ID the catalog and invoice sections will link to. Never renumbered. |
| `SI-00001` | Site | One per research row. Matched across imports by name + ZIP, then phone + ZIP, then street + ZIP. |
| `CH-0001` | Chain | One per parent company; also gets a corporate Account. |
`id_map.json` is the register. Don't edit it by hand. A facility that drops out of the research keeps its ID and shows as "no longer listed".

## Data model (plain entities, exportable as CSV/JSON per entity for Base44)
- **Account**: who buys and decides. `kind` = facility | corporate. Research fields (name, tier, category, state, area, chain) + rep fields (owner, priority, parent account, new build, next step + date).
- **Site**: a physical location = one research row (address, phone, website, research contact text, notes, sources, flags, size signal, lat/lng).
- **Chain**: parent company with all the spellings seen in research (`aliases`), its sites, and its corporate account.
- **Contact**: split from the research text (marked "from research, unverified") or added by a rep.
- **Opportunity**: one open per account. Stage, stage entered date, checkpoint ticks, lost reason + revisit date. Tier C chain sites have none: the chain's corporate account carries the pitch.
- **StageChange**: every move, with days spent in the old stage and any checkpoints skipped (with the reason).
- **Activity**: call, visit, email (logged), note. Nothing is ever sent.
- **Document**, **User**, **Role**: roles hold permissions; each user can override any permission.

## Pipeline
Targeted → Contacted → Qualified → Invoices received → Report approved → Report delivered → Membership signed → Onboarding → Savings verified, plus Lost / Not now (reason + revisit date). Exit checkpoints per stage come from the spec. Moving on with boxes unticked asks for a reason. Stalled after 14 days (Onboarding 30, Savings verified 90; adjustable). New ASC builds swap "Invoices received" for "Opening list received". "Invoices received" and "Report approved" are manual checkboxes until the invoice section exists.

## Rules
- **Every account says where its information came from.** Research accounts show their research list, search date and sources under the name; accounts added by hand (Accounts → + Add account) must give a source (who, what, when; links optional) and show it the same way, marked "Added in CRM". Contacts added or edited need a source too.
- Nothing is ever sent from this tool. No contact details are invented; every site shows its sources.
- Invoices and prices (step 3b) live in the app's data store only, never in git. They are internal: for before/after savings per client and averages across clients, never shown to other prospects. Research size is shown as a signal (ORs, Medicare-certified, sites).

## Steps
1. ✅ Data model + import (`tools/import_research.py`, permanent IDs, chain mapping, contact split, data-quality list)
2. ✅ Accounts table: search, filters, saved views, bulk owner/priority, research card per account
3. ✅ Account page: stage strip + checkpoints, move with reason when boxes are unticked, Lost / Not now (reason + revisit) and reopen, new-build path, next step + date, qualifying facts, contacts (add, edit, confirm, hide, decision maker), log call/visit/email/note (edit, delete), timeline, group sites under a parent account; shared store
3a. ✅ Import fix-ups: extra addresses become their own sites (176, marked verify, nearest area), "several sites" / "sites in several states" / "mentions another state" filters, area research notes on the account page, combined contacts split, type labels tidied. Location section: Google Maps + directions links and the 5 nearest prospects / clients / all (ZIP-centre distances)
3b. (after the CRM steps) Upload a document or invoice; Claude reads it; review; save invoice, lines and dated prices (cost per each) to the account
4. ✅ Pipeline board: columns for the 9 stages + Lost / Not now, drag a card or use its arrow (same checkpoint/reason rules as the account page), filters (owner, state, tier, priority, stalled, new builds, chains, hide Targeted), stalled first in each column
5. ✅ Dashboard: Team / Mine / per person and state filter; tiles (being worked, logged in 7 days, next steps due, stalled, revisits, members); pipeline by stage; next steps; by rep; stalled; revisits; best untouched tier-A leads ranked by Medicare 2024 office volume; recent activity; coverage by state. Import: referral sources (label, filter, lowest priority), Medicare office volume from coordination/medicare-seed, "None found" websites shown as researched, IDs kept for renamed and moved facilities
6. ✅ Map (self-drawn SVG, since claude.ai blocks map tiles): New York, Florida and all-five-states views, pins at ZIP-code centres coloured by stage or research tier, filters (owner, tier, type, stage, chain-owned sites), zoom/pan/pinch, pin card with Google Maps + directions, "In view" list ranked by Medicare volume. State outlines: us-atlas (Census) in data/states.json; d3-geo vendored
7. ✅ Admin: people (add, switch off, per-person permission exceptions), roles & permissions grid, stall-day settings, team activity + change log, data-quality queue (Fixed / Not an issue, fix list CSV for the main chat), Appearance. Exports save inside claude.ai through the `downloads` capability.
   Map views: New York, New Jersey, Pennsylvania, Connecticut, Florida, All five states (each person's last view and filters are remembered in their browser). Sites whose research ZIP belongs to another state are left off the map (the import prints them).
   Also: Map ZIP search (data/zips.js, ZIP centres from the `zipcodes` package), team messages on the dashboard (collection `messages`, internal only, nothing is emailed).
   ✅ Chains view: list of all chains (search, state, several-states, sort) and a chain page (corporate account, chain flags, research spellings, sites by state with their pipeline).
   Next: 3b invoice capture
