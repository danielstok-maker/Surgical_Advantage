# Surgical Advantage brand

Kept by the **main chat**. Other chats copy from here; they don't edit it.

- `surgical-advantage-logo.png`: the official logo (716 × 325 PNG, from the user, 2026-12-18). Blue "S" with a scalpel, "SURGICAL" in blue, "ADVANTAGE" in black.

## Colors (sampled from the logo)
| Use | Color | Hex |
|---|---|---|
| Dark blue (main brand color: "SURGICAL", the S) | dark blue | `#3570A8` |
| Light blue (the S highlight) | light blue | `#6AAAD9` |
| Text ("ADVANTAGE") | near-black | `#111111` |

Theme rule (user, 2026-12-18): **light blue and dark blue**, with the logo at the top left. A deeper navy (e.g. `#1E4A78`) is fine for headers or the sidebar where more contrast is needed; keep any other accent colors to status signals (red/amber/green).

## Glass look (user choice, 2026-12-18): "Light sky glass"
`glass-previews.html` holds the three previews; the user picked **preview 1** (CSS class `.v1`). Its tokens: background gradient `#e9f3fc → #cfe3f6` with radial glows of `#6AAAD9` (top left) and `#3570A8` (bottom right); panels `#ffffff8c` with `backdrop-filter: blur(18px) saturate(140%)`, 1px border `#ffffffcc`, inner top highlight white, radius 22px; text `#0e2540`; accent `#3570A8 → #6AAAD9`; font Outfit. The logo is a data URI placeholder (`LOGO`) in this file; use `surgical-advantage-logo.png`.

## Welcome screen (user choice, 2026-12-18): "Light aurora"
`aurora-welcome-preview.html`, version 1 (`data-sky="day"`): canvas aurora in `#6AAAD9`, `#3570A8`, `#78c8e6` on a `#dcecfa → #f4f9fe` sky, frosted card like the glass panels. Stops under prefers-reduced-motion. Logo placeholder `LOGO` = `surgical-advantage-logo.png`.

**Light is the default everywhere (user, 2026-12-18)**, even on devices set to dark mode; dark/navy only as an opt-in setting.
