---
description: (Main chat only) Merge finished state work into main and update the board
argument-hint: <branch> [<branch> ...]   state chat branches to merge
---

Merge these state chat branches into `main`: $ARGUMENTS

1. `git fetch origin main` and each branch named. Check out `main` (create it from `origin/main`).
2. For each branch, look at what it changes (`git diff main...origin/<branch> --stat`). It should touch only `states/<ST>/`. If it touches anything else, stop and ask the user.
3. Merge it (`git merge --no-ff origin/<branch>`). On a conflict inside `states/<ST>/`, keep the branch's version unless the user says otherwise.
4. Read each merged state's "Handoff to main" section:
   - add new chains to `coordination/chains.md` (one row per parent company, with the areas seen),
   - add decisions to `coordination/decisions.md` with today's date,
   - update `coordination/STATUS.md` from every `states/*/STATE.md`.
   Then clear the handled items from each handoff section ("Handled by main on <date>").
5. Commit ("Sync <states> into main") and push `main`. This needs the user's say-so for this session; ask once if you don't have it.
6. Tell the user what merged, the new totals, and any chain that now appears in 2+ areas (worth one corporate pitch).
