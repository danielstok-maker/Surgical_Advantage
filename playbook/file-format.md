# Area file format

A helper writes one file, `states/<ST>/<area>/prospects.json`, then runs:

```bash
python3 tools/build_area_files.py states/<ST>/<area>/prospects.json
```

That writes `<area>_gpo_prospects.xlsx` and `<area>_gpo_outreach.md` next to it, in the same layout as Brooklyn. Edit the JSON and re-run to change anything; don't hand-edit the generated files.

## prospects.json

```json
{
  "state": "NY",
  "area": "Queens",
  "searched_on": "2026-12-11",
  "notes": "Optional: anything the state chat should know about this area.",
  "facilities": [
    {
      "tier": "A",
      "facility": "Example Vein & Vascular",
      "type": "Vascular surgery office (OBL)",
      "specialties": "PAD angioplasty, vein ablation",
      "address": "123 Main St, Queens, NY 11101",
      "phone": "(718) 555-0100 (alt. (718) 555-0199)",
      "website": "examplevein.com",
      "contact": "Dr. Jane Doe, MD – Founder, Vascular Surgeon",
      "email": "Not public – use website contact form",
      "notes": "Three NY sites – one agreement could cover all.",
      "chain": "",
      "status": "Not contacted",
      "sources": ["examplevein.com/about", "npiregistry.cms.hhs.gov (NPI 1234567890)"],
      "email_subject": "Lowering PAD supply costs at Example Vein & Vascular",
      "email_to": "Dr. Jane Doe",
      "email_body": "Dear Dr. Doe,\n\n...\n\nBest regards,\n[Your Name]\n[Title], [GPO Name]\n[Phone] | [Email]\n[Website]"
    }
  ]
}
```

- `tier`: `A`, `B` or `C` (see `playbook/targets.md`). The tool sorts by tier and numbers the rows.
- `chain`: the parent company for tier C (and any A/B that belongs to a group); empty otherwise. **Write the parent's name exactly as it appears in bold in `coordination/chains.md`** (e.g. `SCA Health (Optum / UnitedHealth)`, `USPI (Tenet)`); put qualifiers such as "JV", "51%", "likely" or the local site name in `notes`, not in `chain`. If the parent isn't in chains.md yet, use its plain legal name and flag it in the handoff.
- **Referral sources** (`playbook/targets.md`): tier `C`, and `notes` starts with exactly `Referral source:` so the CRM and the board can find them.
- `status`: starts as `Not contacted`. Later values: `Verified`, `Sent`, `Replied`, `Meeting`, `Member`, `Not interested`, `Closed`.
- Required: `tier`, `facility`, `type`, `address`, `phone`, `website`, `contact`, `email`, `sources`.
- `website`: the facility's own official site; for a chain or hospital site, the page for that location if there is one, else the parent's site. Write exactly "None found" if there is none; doubts go in `notes`, never in this field (the build tool refuses anything else). Never a directory listing (Zocdoc, Healthgrades, Yelp) or a guessed address. The tool stops and lists anything missing. (`email` is the public address or "Not public – …"; still never guessed.)
- **Email drafts are paused (2026-12-11).** Leave out `email_subject`, `email_to` and `email_body`. Without them the tool writes only the Prospects tab and a facility list. When drafts are turned back on, add them to the same JSON and re-run.
