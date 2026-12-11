#!/usr/bin/env python3
"""Rebuild the two tables in coordination/STATUS.md from the state files.

Usage: python3 tools/status_board.py          (rewrites coordination/STATUS.md tables)

Reads every states/<ST>/STATE.md "Areas" table and every area's prospects.json.
Brooklyn has no prospects.json; its counts are fixed below. Main chat only.
"""
import json
import re
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STATUS = ROOT / "coordination" / "STATUS.md"
FIXED = {("NY", "brooklyn"): {"A": 8, "B": 12, "C": 5, "drafts": True}}
ORDER = ["NY", "NJ", "PA", "CT", "FL"]


def areas(st):
    rows = []
    for line in (ROOT / "states" / st / "STATE.md").read_text().splitlines():
        m = re.match(r"\|\s*(.+?)\s*\|\s*`([^`]+)`\s*\|\s*([^|]+?)\s*\|", line)
        if m:
            rows.append({"name": m.group(1), "folder": m.group(2), "status": m.group(3)})
    return rows


def counts(st, folder):
    if (st, folder) in FIXED:
        return FIXED[(st, folder)]
    p = ROOT / "states" / st / folder / "prospects.json"
    if not p.exists():
        return None
    fs = json.loads(p.read_text()).get("facilities", [])
    c = {t: sum(f.get("tier") == t for f in fs) for t in "ABC"}
    c["drafts"] = any(f.get("email_body") for f in fs)
    return c


def short(name):
    return re.sub(r"\s*\(.*\)$", "", name)


def main():
    states = [s for s in ORDER if (ROOT / "states" / s / "STATE.md").exists()]
    states += sorted(p.parent.name for p in (ROOT / "states").glob("*/STATE.md") if p.parent.name not in states)
    board = ["| State | Areas done / total | Prospects | In progress | Not started |", "|---|---|---|---|---|"]
    sheets = ["| State | Area | Prospects | Spreadsheet | Readable copy |", "|---|---|---|---|---|"]
    tot_done = tot_all = tot_p = 0
    for st in states:
        rows = areas(st)
        done = [r for r in rows if r["status"].lower().startswith(("done", "verifying"))]
        prog = [short(r["name"]) for r in rows if r["status"].lower().startswith("search")]
        todo = [short(r["name"]) for r in rows if r["status"].lower().startswith("not started")]
        n = 0
        for r in done:
            c = counts(st, r["folder"])
            if not c:
                continue
            k = c["A"] + c["B"] + c["C"]
            n += k
            slug = r["folder"].replace("-", "_")
            base = f"../states/{st}/{r['folder']}/{slug}"
            note = "" if c["drafts"] else ", list only"
            sheets.append(f"| {st} | {short(r['name'])} | {k} (A {c['A']}, B {c['B']}, C {c['C']}){note} | "
                          f"[{slug}_gpo_prospects.xlsx]({base}_gpo_prospects.xlsx) | "
                          f"[{slug}_gpo_outreach.md]({base}_gpo_outreach.md) |")
        board.append(f"| {st} | {len(done)} / {len(rows)} | {n} | {', '.join(prog) or '—'} | {', '.join(todo) or '—'} |")
        tot_done += len(done); tot_all += len(rows); tot_p += n
    board.append(f"| **Total** | **{tot_done} / {tot_all}** | **{tot_p}** | | |")

    s = STATUS.read_text()
    s = re.sub(r"Last updated: [0-9-]+", f"Last updated: {date.today().isoformat()}", s)
    s = re.sub(r"\| State \| Areas done.*?\n(?=\n)", "\n".join(board) + "\n", s, count=1, flags=re.S)
    s = re.sub(r"\| State \| Area \| Prospects.*?(?=\n\n|\Z)", "\n".join(sheets), s, count=1, flags=re.S)
    STATUS.write_text(s.rstrip() + "\n")
    print(f"{tot_done}/{tot_all} areas, {tot_p} prospects, {len(sheets) - 2} spreadsheets")


if __name__ == "__main__":
    main()
