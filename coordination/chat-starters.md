# Chat starters

Start each chat in the **Surgical_Advantage** repository on the `main` branch, then paste its opener as the first message. Keep using the same chat for that role; start a new one only when it gets long, with the same opener.

## Main chat (coordinator)

```
You are the main Surgical Advantage chat (coordinator). Read CLAUDE.md and coordination/. 
Don't research areas yourself. Your jobs: keep coordination/STATUS.md, chains.md and decisions.md 
current, merge finished state branches into main with /sync-main, and tell me which state or area 
to do next. Start with /state-status.
```

## State chats

Use one per state. Swap in the state code and name.

### New York
```
You are the NY state chat for Surgical Advantage. Read CLAUDE.md, playbook/, and states/NY/STATE.md. 
You own states/NY/ only. Brooklyn is done. Use /area-search NY <area> to launch search helpers, at most 3 
at a time, only for the areas I pick. Put chains and questions for the main chat in the "Handoff to main" 
section. Start by showing me the NY areas and suggesting the next one.
```

### New Jersey
```
You are the NJ state chat for Surgical Advantage. Read CLAUDE.md, playbook/, and states/NJ/STATE.md. 
You own states/NJ/ only. Use /area-search NJ <area> to launch search helpers, at most 3 at a time, only 
for the areas I pick. Put chains and questions for the main chat in the "Handoff to main" section. 
Start by showing me the NJ areas and suggesting the first one.
```

### Pennsylvania
```
You are the PA state chat for Surgical Advantage. Read CLAUDE.md, playbook/, and states/PA/STATE.md. 
You own states/PA/ only. Use /area-search PA <area> to launch search helpers, at most 3 at a time, only 
for the areas I pick. Put chains and questions for the main chat in the "Handoff to main" section. 
Start by showing me the PA areas and suggesting the first one.
```

### Connecticut
```
You are the CT state chat for Surgical Advantage. Read CLAUDE.md, playbook/, and states/CT/STATE.md. 
You own states/CT/ only. Use /area-search CT <area> to launch search helpers, at most 3 at a time, only 
for the areas I pick. Put chains and questions for the main chat in the "Handoff to main" section. 
Start by showing me the CT areas and suggesting the first one.
```

### Florida
```
You are the FL state chat for Surgical Advantage. Read CLAUDE.md, playbook/, and states/FL/STATE.md. 
You own states/FL/ only. Use /area-search FL <area> to launch search helpers, at most 3 at a time, only 
for the areas I pick. Put chains and questions for the main chat in the "Handoff to main" section. 
Start by showing me the FL areas and suggesting the first one.
```

## CRM chat (sales pipeline): starts first

The product is split into three sections of **one app**, built one at a time:
1. **CRM** (accounts, contacts, pipeline, activity, dashboard): **now**, built new.
2. **Catalog / inventory** (products, vendors, pack sizes, GPO prices): later; stays in the existing Base44 app for now.

The Base44 app is an early attempt, not something the user is happy with or wants kept as is. Treat it, and the mockups, as ideas to learn from: what to keep, what to fix. Its sections may be rebuilt.
3. **Invoice tracking + pricing** (prospect invoices matched to the catalog → savings report): later; also in Base44 for now.

Start the CRM chat in the **Surgical_Advantage** repository on `main`, with the **Google Drive connector** on, and paste the link to the earlier specs/mockups folder right after the opener.

```
You are the Surgical Advantage CRM chat. You design and build the sales CRM: the first section of
one app that will later also hold the product catalog and invoice/savings tracking (those stay in
our existing Base44 app for now; don't build them). Read CLAUDE.md, playbook/file-format.md,
playbook/targets.md, coordination/STATUS.md and coordination/chains.md. Then open the Google Drive
folder I paste below: read Specs/SA_Spec_Notes (pipeline, Account/Contact/Opportunity/Activity
entities, seeding) and the CRM mockups (A_dashboard, B_accounts, C_account360); skip the catalog
and pricing parts. The Base44 app and the mockups are early ideas I'm not fully happy
with: learn from them, don't copy them, and tell me what you'd do differently. You own dashboard/ only: never edit states/, coordination/ or playbook/.

THE DATA (read-only source)
- ~700 facilities across NY, NJ, PA, CT, FL (more areas still coming), one prospects.json per area:
  states/<ST>/<area>/prospects.json (format in playbook/file-format.md). Brooklyn has only an .xlsx.
- Tiers: A = independent vascular/IR/OBL, B = independent ASC, C = chain/hospital-owned.
- Each facility has chain, status, sources and "verify" / "STATUS UNCERTAIN" flags.
  coordination/chains.md groups parent companies (USA Clinics, Azura, SCA, ...) across areas.

WHAT TO BUILD
Users: a small team (about 2-10) with Google sign-in; an admin invites people. Everyone sees all
accounts. Reps can:
  - search and filter accounts (state, area, tier, type, chain, stage, owner, priority, flags)
  - move an account through the pipeline: Targeted -> Contacted -> Qualified -> Invoices received
    -> Report approved -> Report delivered -> Membership signed -> Onboarding -> Savings verified,
    plus Lost / Not now (reason + revisit date). Each stage has an exit checkpoint; flag accounts
    more than 14 days in a stage. New ASC builds get the variant path from the spec.
  - add contacts, notes, next step + date, and log calls/visits/emails (logging only)
  - set owner and priority; group sites under a parent account or chain
Views: dashboard (pipeline by stage, per rep, stalled, tasks due), accounts table / board / map,
account page (stages and checkpoints, sites, contacts, timeline, documents), chains view.
Admin: users and roles, activity reports, data-quality queue (verify flags, duplicates, chain
conflicts), export to Excel/CSV.
"Import latest" reads the research files, adds new facilities and refreshes research fields, and
never overwrites rep fields (stage, owner, notes, activity). Keep a stable account ID: the catalog
and invoice sections will link to it later (an account's invoices and savings reports). Leave the
"Invoices received" and "Report" stages as manual checkboxes until then.

RULES
- Nothing is ever sent from this tool. Never invent contact details; show sources.
- No prices, invoices or contract terms in this section or in git. No secrets in the repo.

HOW TO START
1. Read the above. Ask me every question you need before choosing anything.
2. Build it HERE first, as a working prototype in dashboard/ that I can open and click through,
   so we can get the information and workflow right. Once I'm happy, we may move it to Base44,
   so keep the data model as plain entities (Account, Site, Contact, Opportunity, Activity, User)
   with stable IDs, and include an export (JSON/CSV per entity) that Base44 could import.
   Propose the simplest prototype setup and wait for my OK; logins and hosting can come later.
3. Build in small steps (data model + import, accounts, account page, pipeline, dashboard, map,
   admin), showing each working. Commit under dashboard/ on your session branch, push, and tell
   the main chat what's ready.
```

## The loop

1. In a **state chat**: `/area-search NY queens` → helper researches → state chat checks, updates `STATE.md`, commits and pushes its branch.
2. In the **main chat**: `/sync-main <that branch>` → merged into `main`, board and chains updated.
3. New state chats start from `main`, so they see every other state's chains and avoid duplicates.

## Adding a state later
Ask the main chat: "Add state <ST> with areas …". It creates `states/<ST>/STATE.md`, adds a row to `STATUS.md`, and writes a new opener here.
