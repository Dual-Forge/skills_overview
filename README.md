# Skills overview

**Your agent skills, rendered as a room you can walk through—not a spreadsheet.**

This project turns every `SKILL.md` under your local `.agents/skills` tree into a single, self-contained HTML page: names, descriptions, smart categories, search, light/dark theme, and one-click copies for folder paths and skill ids. No bundler, no dev server required—unless you want one.

---

## Why it exists

Agent skills live as small markdown files with YAML frontmatter. That is perfect for authoring and version control, but awkward to *browse*. This tool closes the loop: **author in the editor, admire in the browser.**

---

## Quick start

```bash
npm install
npm run sync
```

Then open **`skills-overview.html`** in your browser (double-click, or drag into a tab).

After you add, rename, or edit skills, run **`npm run sync`** again so the page stays honest.

---

## What you get

| Capability | Notes |
|------------|--------|
| **Full library** | One card per skill folder that contains `SKILL.md`. |
| **Search** | Filters by name, folder slug, and description. Press `/` to focus search. |
| **Categories** | Auto-grouped chips (e.g. design, workflow, React/Vercel)—no hand-maintained lists. |
| **Layout** | Bento-style grid; longer descriptions span wider on large screens. |
| **Theme** | Dark by default; toggle persists in `localStorage`. |
| **Delight** | “Surprise me” jumps to a random visible skill. |
| **Copy** | Folder path and skill id (Clipboard API; use `http://` via `npx serve` if the browser blocks `file://`). |

---

## Point sync at another folder

By default, skills are read from:

`%USERPROFILE%\.agents\skills` (macOS/Linux: `~/.agents/skills`)

Override for one run:

```bash
# Windows (PowerShell)
$env:AGENTS_SKILLS_ROOT="D:\path\to\skills"; npm run sync

# macOS / Linux
AGENTS_SKILLS_ROOT=/path/to/skills npm run sync
```

---

## How it works

1. **`skills-overview.template.html`** — layout, styles, and client-side behavior; contains a `%%%SKILLS_JSON%%%` placeholder.
2. **`tools/sync-skills.mjs`** — walks skill directories, parses frontmatter with the `yaml` package, assigns a primary category, injects JSON, writes **`skills-overview.html`**.
3. **`skills-overview.html`** — generated output. Regenerate; do not hand-edit (changes would be overwritten).

```text
  .agents/skills/*/SKILL.md
           │
           ▼
   npm run sync  (sync-skills.mjs)
           │
           ▼
   skills-overview.html  ──► open in browser
```

---

## Optional: local server

If copy-to-clipboard is blocked on `file://`, or you prefer a URL:

```bash
npx --yes serve .
```

Open the printed address and choose `skills-overview.html`.

---

## Requirements

- **Node.js** 18+ (for `npm` and the sync script)

---

## License

Private / use as you like unless you add a formal license.

---

*Built for people who collect skills like postcards—and want to see the whole collection on one table.*
