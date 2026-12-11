#!/usr/bin/env python3
"""Build an area's prospect spreadsheet and outreach doc from its prospects.json.

Usage: python3 tools/build_area_files.py states/<ST>/<area>/prospects.json

Writes <area>_gpo_prospects.xlsx and <area>_gpo_outreach.md next to the JSON.
Format: playbook/file-format.md. Needs openpyxl (pip install openpyxl).
"""
import json
import sys
from pathlib import Path

REQUIRED = ["tier", "facility", "type", "address", "phone", "contact",
            "email", "sources", "email_subject", "email_body"]
TIER_LABEL = {
    "A": "A – Independent vascular / IR / OBL (best fit)",
    "B": "B – Independent ASC",
    "C": "C – Chain / corporate (pitch corporate)",
}
PLACEHOLDERS = "`[GPO Name]`, `[X–Y]%`, `[Your Name]`, `[Title]`, `[Phone]`, `[Email]`, `[Website]`"


def load(path):
    data = json.loads(path.read_text())
    facs = data.get("facilities") or []
    problems = []
    for i, f in enumerate(facs, 1):
        missing = [k for k in REQUIRED if not f.get(k)]
        if missing:
            problems.append(f"  #{i} {f.get('facility', '?')}: missing {', '.join(missing)}")
        if f.get("tier") not in TIER_LABEL:
            problems.append(f"  #{i} {f.get('facility', '?')}: tier must be A, B or C")
    if problems:
        sys.exit("prospects.json has problems:\n" + "\n".join(problems))
    facs.sort(key=lambda f: f["tier"])  # stable: keeps order within a tier
    return data, facs


def sources_text(f):
    s = f["sources"]
    return "; ".join(s) if isinstance(s, list) else str(s)


def write_xlsx(out, facs):
    from openpyxl import Workbook
    from openpyxl.styles import Alignment, Font, PatternFill

    wb = Workbook()
    ws = wb.active
    ws.title = "Prospects"
    ws.append(["#", "Priority", "Facility", "Type", "Specialties / Procedures",
               "Address", "Phone", "Website", "Key contact(s)", "Email",
               "Notes / hooks", "Status", "Sources"])
    for i, f in enumerate(facs, 1):
        notes = f.get("notes", "")
        if f.get("chain"):
            notes = f"Chain: {f['chain']}. {notes}".strip()
        ws.append([i, f["tier"], f["facility"], f["type"], f.get("specialties", ""),
                   f["address"], f["phone"], f.get("website", ""), f["contact"],
                   f["email"], notes, f.get("status", "Not contacted"), sources_text(f)])
    em = wb.create_sheet("Email drafts")
    em.append(["#", "Facility", "To (contact)", "Subject", "Email body (DRAFT – not sent)"])
    for i, f in enumerate(facs, 1):
        em.append([i, f["facility"], f.get("email_to") or f["contact"],
                   f["email_subject"], f["email_body"]])

    head_fill = PatternFill("solid", fgColor="1F3A5F")
    widths = {"Prospects": [4, 8, 34, 26, 30, 34, 22, 26, 32, 24, 36, 14, 40],
              "Email drafts": [4, 34, 28, 40, 90]}
    for sheet in (ws, em):
        for cell in sheet[1]:
            cell.font = Font(bold=True, color="FFFFFF")
            cell.fill = head_fill
        for col, w in enumerate(widths[sheet.title], 1):
            sheet.column_dimensions[sheet.cell(1, col).column_letter].width = w
        for row in sheet.iter_rows(min_row=2):
            for cell in row:
                cell.alignment = Alignment(wrap_text=True, vertical="top")
        sheet.freeze_panes = "A2"
    wb.save(out)


def md_cell(v):
    return str(v).replace("|", "/").replace("\n", " ")


def write_md(out, data, facs):
    area, state = data.get("area", "?"), data.get("state", "?")
    L = [f"# {area}, {state} GPO outreach: {len(facs)} prospects and email drafts", "",
         f"**Status: DRAFTS ONLY. Nothing has been sent.** Fill in the placeholders before sending: {PLACEHOLDERS}.", "",
         "Priority tiers: **A** = independent vascular/IR/OBL (best fit) · **B** = independent ASC · **C** = chain/corporate (pitch corporate procurement).", "",
         "**Verify each contact by phone before sending.** No emails were guessed.", ""]
    if data.get("searched_on"):
        L += [f"Searched on {data['searched_on']}.", ""]
    if data.get("notes"):
        L += [data["notes"], ""]
    L += ["## Prospect list", "",
          "| # | Tier | Facility | Type | Address | Phone | Key contact |",
          "|---|---|---|---|---|---|---|"]
    for i, f in enumerate(facs, 1):
        L.append("| " + " | ".join(md_cell(x) for x in
                 [i, f["tier"], f["facility"], f["type"], f["address"], f["phone"], f["contact"]]) + " |")
    L += ["", "## Email drafts", ""]
    for i, f in enumerate(facs, 1):
        L += [f"### {i}. {f['facility']}", "",
              f"- **Tier:** {TIER_LABEL[f['tier']]}",
              f"- **Address:** {f['address']}",
              f"- **Phone:** {f['phone']}"]
        for key, label in [("website", "Website"), ("contact", "Contact"), ("email", "Email"),
                           ("specialties", "Specialties"), ("chain", "Chain"), ("notes", "Notes")]:
            if f.get(key):
                L.append(f"- **{label}:** {f[key]}")
        L += [f"- **Sources:** {sources_text(f)}", "",
              f"**Subject:** {f['email_subject']}", ""]
        # Two trailing spaces keep signature lines apart in markdown.
        body = [ln + "  " if ln.startswith(("Best regards", "[")) else ln
                for ln in f["email_body"].split("\n")]
        L += body + ["", "---", ""]
    out.write_text("\n".join(L))


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    path = Path(sys.argv[1])
    data, facs = load(path)
    slug = path.parent.name.replace("-", "_")
    xlsx = path.parent / f"{slug}_gpo_prospects.xlsx"
    md = path.parent / f"{slug}_gpo_outreach.md"
    write_xlsx(xlsx, facs)
    write_md(md, data, facs)
    counts = {t: sum(f["tier"] == t for f in facs) for t in "ABC"}
    print(f"Wrote {xlsx} and {md}: {len(facs)} facilities "
          f"(A {counts['A']}, B {counts['B']}, C {counts['C']}).")


if __name__ == "__main__":
    main()
