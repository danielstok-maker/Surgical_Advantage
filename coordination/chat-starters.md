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

## The loop

1. In a **state chat**: `/area-search NY queens` → helper researches → state chat checks, updates `STATE.md`, commits and pushes its branch.
2. In the **main chat**: `/sync-main <that branch>` → merged into `main`, board and chains updated.
3. New state chats start from `main`, so they see every other state's chains and avoid duplicates.

## Adding a state later
Ask the main chat: "Add state <ST> with areas …". It creates `states/<ST>/STATE.md`, adds a row to `STATUS.md`, and writes a new opener here.
