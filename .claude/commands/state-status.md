---
description: Summarize where one state, or every state, stands
argument-hint: [<ST>]   omit for all states
---

Report status for: ${ARGUMENTS:-all states}

- For one state: read `states/<ST>/STATE.md` and list each area with its status, counts by tier, and what's next. Mention anything waiting in "Handoff to main".
- For all states (main chat): read every `states/*/STATE.md` and `coordination/STATUS.md`. Give a short table (state, areas done / total, prospects so far, next area), then any handoffs waiting for the main chat.
- Count prospects from each area's `prospects.json` (Brooklyn: 25, from its spreadsheet).
- Report only; change no files.
