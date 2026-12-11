---
description: Launch search helpers for one or more areas of this chat's state
argument-hint: <ST> <area> [<area> ...]   e.g. NY queens long-island
---

Run area searches for: $ARGUMENTS

1. The first word is the state code; the rest are area names. Check each area is listed in `states/<ST>/STATE.md` (add it under Areas if the user asked for a new one) and isn't already **Done**.
2. For each area, set its status in `STATE.md` to **Searching** and create `states/<ST>/<area-slug>/`.
3. Launch one `area-prospector` agent per area, at most 3 at a time, in the background. Give each: the state code, area name, folder path, and any notes for that area from `STATE.md`.
4. When each finishes: open its `prospects.json`, spot-check 3 facilities (tiers right, sources listed, no guessed emails, no duplicates with other areas). Fix or re-run if needed.
5. Update `STATE.md`: status **Done**, counts by tier, top leads, and add any chains to the "Handoff to main" section.
6. Commit the area folder and `STATE.md` together ("Add <Area>, <ST> prospects"), and push this chat's branch.
7. Tell the user: counts, best leads, anything doubtful, and that nothing was sent.
