# UI Customizations

`index.html` is a **Design Canvas export (bundle)**. It is regenerated whenever
a new bundle is downloaded from the builder and uploaded here, which overwrites
any hand edits. To keep custom UI changes from being lost, they are stored as a
**re-runnable patch** in [`apply-customizations.js`](apply-customizations.js)
and re-applied automatically by a GitHub Action.

## How it works

1. You design in Design Canvas, download `index.html`, and upload it to `main`
   (as usual).
2. The **Apply UI customizations** workflow
   ([`.github/workflows/apply-customizations.yml`](.github/workflows/apply-customizations.yml))
   runs `node apply-customizations.js index.html`.
3. If the export isn't patched yet, the script applies the customizations and
   the Action commits the result back to `main`. Your host then deploys the
   patched version.

The script is **idempotent** (re-running does nothing if already patched) and
**safe** (if the builder markup changed and no longer matches, it logs a
warning and leaves `index.html` untouched instead of corrupting it — see below).

### To run it locally instead of relying on the Action
```bash
node apply-customizations.js index.html
```

## Current customizations

| Section | Change |
|---|---|
| `#kenapa` — "Kenapa Kami Serius soal Keripik?" | Reason cards restyled to the **A1 "Kraft Tag"** look: white cards + soft shadow, an icon chip per card (via CSS `nth-child` mask), an index number, and hover states (left red accent, icon fills red, title underline grows, card lifts). Scoped to `#kenapa`; the `whyCards` data is untouched. Respects `prefers-reduced-motion` and keyboard `:focus-within`. |

## Maintenance note

If you **redesign the "Kenapa Kami" section in the builder**, the export's card
markup will change and the script's `OLD` block will no longer match — the
Action will log a warning and skip (your builder version ships as-is). At that
point either drop this customization or update the `OLD`/`NEW`/`STYLE` blocks in
`apply-customizations.js` to match the new export.

## To remove this automation

Delete `apply-customizations.js`, `.github/workflows/apply-customizations.yml`,
and this file. The next uploaded export will then deploy exactly as exported.
