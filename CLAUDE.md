# Surgical Advantage

Surgical Advantage recruits outpatient surgical and vascular providers (office-based labs, ambulatory surgery centers, vein/IR practices) into a group purchasing organization (GPO). This repository holds the prospect research and draft outreach for each state and area. There is no app code in it yet.

## How the chats are organized

| Who | What it does | Where it works |
|---|---|---|
| **Main chat** (coordinator) | Keeps the big picture: the status board, cross-state decisions, chains seen in several areas, merging state work into `main`. Does not do area research itself. | `coordination/`, `CLAUDE.md`, `playbook/` |
| **State chats** (one each: NY, NJ, PA, CT, FL) | Owns one state: picks the next areas, launches search helpers, reviews their output, keeps `states/<ST>/STATE.md` current. | `states/<ST>/` only |
| **Helper agents** (`area-prospector`) | Launched by a state chat only when an area needs researching. Researches one area, writes its two files, reports back. Never edits status files. | `states/<ST>/<area>/` only |
| **CRM chat** | Builds the sales CRM (accounts, contacts, pipeline, activity, dashboard, map, admin) over the research data. **Secondary, after the core CRM:** invoice capture (upload, Claude reads it, review, save lines and dated prices against the account) for internal before/after savings; catalog matching and savings reports come later. Reads `states/` and `coordination/`; never edits them. | `dashboard/` only |

Rules for who touches what:
- A state chat edits only its own `states/<ST>/` folder. It reports to the main chat through `states/<ST>/STATE.md` (the "Handoff to main" section), not by editing `coordination/`.
- Only the main chat edits `coordination/`, `playbook/`, `CLAUDE.md` and `.claude/`, and only it creates a new state folder.
- **Slow mode (since 2026-12-11, replaces continuous mode):** to keep usage down, only one chat works at a time, with at most one helper, and the main chat starts each job. Finished chats are archived; reopen one (or start a fresh one from `main`) when it has work. Open work waits in `coordination/STATUS.md` under "Open work".
- Helpers are optional: one at a time, only when an area is next.

Copy-paste openers for each chat are in `coordination/chat-starters.md`.

## Layout

```
CLAUDE.md                     this file: roles and rules
coordination/STATUS.md        board: every state and area, with status   (main chat)
coordination/chains.md        chains/corporate groups seen across areas  (main chat)
coordination/decisions.md     dated log of decisions                     (main chat)
coordination/chat-starters.md opening messages for each chat
playbook/targets.md           who we target, tiers A/B/C, how many per area
playbook/research-rules.md    sourcing and verification rules
playbook/email-guide.md       email structure and placeholders by tier
playbook/file-format.md       the JSON a helper writes, and the output files
states/<ST>/STATE.md          one state: areas, status, notes, handoff   (state chat)
states/<ST>/<area>/           one area's files                           (helper)
tools/build_area_files.py     turns an area's prospects.json into .xlsx + .md
tools/status_board.py         rebuilds the STATUS.md tables (main chat, on /sync-main)
.claude/agents/area-prospector.md   the search helper
.claude/commands/             /area-search, /state-status, /sync-main
```

Area folder names are lowercase with hyphens (`long-island`, `miami-dade-broward`). Each finished area has:
- `prospects.json`: the source data (see `playbook/file-format.md`)
- `<area>_gpo_prospects.xlsx`: Prospects tab (+ Email drafts tab when drafts are on)
- `<area>_gpo_outreach.md`: the same list (and emails, if drafted), easy to read on a phone

**Email drafts are paused (since 2026-12-11).** New areas are prospect lists only. Drafts can be added to an area's `prospects.json` later and the files rebuilt.

Brooklyn (`states/NY/brooklyn/`) was made before this format and has no `prospects.json`; leave it as is.

## Non-negotiable rules
- **Nothing is ever sent.** All emails are drafts. No tool in this repo emails, calls or submits forms.
- **Never guess an email address.** If none is public, write "Not public" and say how to reach them (web form, phone).
- Every facility lists its sources. Mark anything unconfirmed ("verify", "status uncertain").
- **Real prices and invoices never go in git.** They live only in the app's data store (the CRM's shared store for now), are internal (before/after savings per client, averages across clients) and are never shown to other prospects.
- Placeholders stay as placeholders: `[GPO Name]`, `[X–Y]%`, `[Your Name]`, `[Title]`, `[Phone]`, `[Email]`, `[Website]`.
- Before adding a facility, check `coordination/chains.md` and the state's other areas so the same practice isn't pitched twice.

## Git
- `main` is the home branch. Every new chat starts from it.
- State chats commit on their own session branch and push it. The main chat merges finished state work into `main` (`/sync-main`).
- Don't commit secrets, and don't delete another state's files.
