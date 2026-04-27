# OurInc AI Glossary

A browsable catalog of Claude skills with structured inputs, outputs, examples, and ready-to-paste prompts.

Each entry catalogs one skill: what it does, when to use it, the inputs it expects, the outputs it produces, and a working example. Open any entry to preview, download the SKILL.md, or generate a customized prompt by filling out a form.

## What's in here

- **30 skills** across six categories — Documents, Reading, Design, Authoring, Concierge, Meta
- **Structured metadata** per skill: tagline, when-to-use, when-not-to-use, inputs schema, outputs, examples
- **Five tabs per skill**: Overview, Inputs & Outputs, Try It (live form → prompt), Examples, Full SKILL.md
- **Download** each SKILL.md as a `.md` file
- **Copy** generated prompts straight to your clipboard

## Stack

- Vite 5 + React 18
- No CSS framework — hand-written CSS with custom properties
- Fraunces (display) + IBM Plex Sans/Mono via Google Fonts
- Lucide React icons

## Run it

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Build for production

```bash
npm run build
npm run preview
```

The static output goes to `dist/`. Deploy that anywhere — Vercel, Netlify, S3, Cloudflare Pages, your own server.

## Project structure

```
OurIncAIGlossary/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx              entry point
    ├── App.jsx               state + routing
    ├── styles.css            all styles
    ├── components/
    │   ├── ListView.jsx      catalog grid
    │   ├── DetailView.jsx    per-skill detail with tabs
    │   └── FormField.jsx     input fields for the Try It form
    ├── lib/
    │   ├── helpers.js        merge skills with meta, downloads, defaults
    │   └── markdown.jsx      lightweight markdown renderer
    └── data/
        ├── skills.json       skill descriptions + full SKILL.md bodies
        └── meta.js           categories + per-skill rich metadata
```

## Notes

Skills only execute inside Claude's runtime — this site doesn't and can't run them. The "Try It" tab generates a complete, customized prompt from your inputs that you can paste into Claude to invoke the skill. That's how skills actually work.

The downloaded `.md` is the SKILL.md itself, which is what Claude reads to understand a skill. Full skill folders include scripts and references that aren't bundled here (some are large — xlsx alone is over 1 MB).

## Editing skills

To add a skill: append an entry to `src/data/skills.json` with the schema `{name, description, category, path, body}`, then add a matching key to `SKILLS_META` in `src/data/meta.js`.

To change categories or accent colors: edit `CATEGORIES` at the top of `src/data/meta.js`.
