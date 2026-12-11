# Decisions

Kept by the **main chat**. Newest first.

## 2026-12-11
- **Email drafts paused.** Areas produce prospect lists only (spreadsheet Prospects tab + facility list). `email_subject`/`email_body` are now optional in `prospects.json`; drafts can be added later and the files rebuilt. Brooklyn keeps its existing drafts.
- Every finished area's spreadsheet lives on `main` and is listed in the "Spreadsheets on `main`" table in `STATUS.md`; `/sync-main` checks this on each merge.
- Started next: NY Queens (NY state chat) and FL Miami-Dade & Broward (FL state chat), in parallel.
- Set up the workflow: one main chat that coordinates, one chat per state (NY, NJ, PA, CT, FL), `area-prospector` helpers launched by state chats only when an area is next.
- Areas: NY: Brooklyn, Queens, Manhattan, Bronx, Staten Island, Long Island, Westchester. NJ: North, Central, South. PA: Philadelphia & suburbs, Pittsburgh, Lehigh Valley. CT: Fairfield, New Haven, Hartford counties. FL: Miami-Dade & Broward, Palm Beach, Tampa Bay, Orlando, Jacksonville.
- Every area uses the Brooklyn targets: ~25 facilities, tiers A/B/C, one custom unsent email each (`playbook/targets.md`).
- Brooklyn work moved from the "basement room planning" branch to `states/NY/brooklyn/`. `main` is the home branch.

## 2026-12-10
- Brooklyn search done: 25 prospects (A 8, B 12, C 5), all drafts, nothing sent.
