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
   - run `python3 tools/status_board.py` to rebuild the board and spreadsheet index in `coordination/STATUS.md` from every `states/*/STATE.md` and `prospects.json`,
   - for every area marked **Done**, check its `<area>_gpo_prospects.xlsx` and `<area>_gpo_outreach.md` are now on `main` (if only `prospects.json` came over, run `python3 tools/build_area_files.py` on it and commit the output), and add a row for it to the "Spreadsheets on `main`" table in `STATUS.md`.
   Then clear the handled items from each handoff section ("Handled by main on <date>").
5. Commit ("Sync <states> into main") and push `main`. This needs the user's say-so for this session; ask once if you don't have it.
6. Tell the user what merged, the new totals, the new spreadsheets now on `main`, and any chain that now appears in 2+ areas (worth one corporate pitch).
