#!/usr/bin/env node
/**
 * Enriches stub skills in SKILLS_META with proper inputs, outputs, examples,
 * and buildPrompt — uses your local Claude Code auth (no API key needed).
 *
 * Usage:
 *   node scripts/enrich-meta.mjs
 *   node scripts/enrich-meta.mjs --limit 20
 *   node scripts/enrich-meta.mjs --skill developer-onboarding
 *   node scripts/enrich-meta.mjs --dry-run
 *
 * Output:
 *   scripts/enrichment-progress.json  — checkpoint (resume-safe)
 *   src/data/meta-enriched.js         — final patch, merged by helpers.js
 */

import { readFileSync, writeFileSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { spawn } from "child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");

// Use local Claude Code binary — no API key required
const CLAUDE_BIN = "/Users/ahmedragab/.local/bin/claude";
const MODEL = "claude-haiku-4-5-20251001";
const BATCH_SIZE = 2;  // conservative to avoid rate limits
const BODY_LIMIT = 3500; // chars sent to Claude per skill
const CHECKPOINT = resolve(__dirname, "enrichment-progress.json");
const OUTPUT = resolve(ROOT, "src/data/meta-enriched.js");

/* ─── Parse CLI args ─────────────────────────────────────────────── */
const args = process.argv.slice(2);
const limitArg  = args.includes("--limit")  ? parseInt(args[args.indexOf("--limit")  + 1]) : null;
const skillArg  = args.includes("--skill")  ? args[args.indexOf("--skill")  + 1] : null;
const dryRun    = args.includes("--dry-run");

/* ─── Load data ──────────────────────────────────────────────────── */
const allSkills = JSON.parse(readFileSync(resolve(ROOT, "src/data/skills.json"), "utf8"));
const { SKILLS_META } = await import(resolve(ROOT, "src/data/meta.js"));

/* ─── Find stubs ─────────────────────────────────────────────────── */
let stubs = allSkills.filter((s) => {
  const m = SKILLS_META[s.name];
  return m && m.inputs.length === 0 && m.examples.length === 0 && s.body?.length > 100;
});

if (skillArg) stubs = stubs.filter((s) => s.name === skillArg);
if (limitArg)  stubs = stubs.slice(0, limitArg);

console.log(`Found ${stubs.length} stubs to enrich.`);
if (dryRun) { console.log("--dry-run: exiting."); process.exit(0); }

/* ─── Load / save checkpoint ─────────────────────────────────────── */
const progress = existsSync(CHECKPOINT)
  ? JSON.parse(readFileSync(CHECKPOINT, "utf8"))
  : {};

function saveCheckpoint() {
  writeFileSync(CHECKPOINT, JSON.stringify(progress, null, 2));
}

/* ─── Claude CLI call ────────────────────────────────────────────── */
async function callClaude(skillName, category, body) {
  const bodyTrimmed = body.slice(0, BODY_LIMIT);

  const prompt = `You extract structured UI form metadata from AI skill definitions.
Return ONLY a single valid JSON object — no markdown fences, no explanation.
The JSON must be parseable with JSON.parse().

Skill name: ${skillName}
Category: ${category}

SKILL.md (first ${BODY_LIMIT} chars):
${bodyTrimmed}

Extract this exact JSON structure:
{
  "whenToUse": ["<5-12 word concrete scenario>"],
  "whenNotToUse": ["<anti-pattern, 5-12 words>"],
  "inputs": [
    {
      "id": "<camelCaseId>",
      "label": "<2-5 word human label>",
      "type": "text" | "textarea" | "select" | "multi",
      "required": true | false,
      "placeholder": "<helpful example value>",
      "options": ["..."],
      "default": "..."
    }
  ],
  "outputs": ["<what the user receives>"],
  "examples": [
    {
      "title": "<3-7 word specific use case>",
      "note": "",
      "prompt": "<30-80 word ready-to-use prompt that naturally invokes this skill>"
    }
  ],
  "buildPromptTemplate": "Use the ${skillName} skill to ..."
}

Rules:
- whenToUse: 3-5 items, concrete and specific
- whenNotToUse: 2-3 items, clear redirections
- inputs: 2-5 fields that make sense as a UI form for this skill.
  Include "options" only for select/multi. Include "default" only when there's a clear sensible value.
- outputs: 2-4 items
- examples: 1-2 items with realistic prompts a user would actually type
- buildPromptTemplate: a plain JS template string using \${v.inputId} syntax (with the "v." prefix).
  Reference ONLY ids you defined in inputs. For optional fields: \${v.field ? 'label: ' + v.field : ''}.
  Example: "Use the ${skillName} skill for \${v.topic} targeting \${v.audience}."`;


  const text = await new Promise((resolve, reject) => {
    const child = spawn(CLAUDE_BIN, [
      "--print",
      "--model", MODEL,
      "--max-turns", "1",
      "--output-format", "text",
    ]);
    let out = "", err = "";
    child.stdout.on("data", (d) => { out += d; });
    child.stderr.on("data", (d) => { err += d; });
    child.on("close", (code) => {
      if (code !== 0) reject(new Error(`claude exited ${code}: ${err.slice(0, 200)}`));
      else resolve(out.trim());
    });
    child.stdin.write(prompt);
    child.stdin.end();
  });
  // Strip any accidental markdown fences
  const clean = text.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();
  return JSON.parse(clean);
}

/* ─── Process one skill ──────────────────────────────────────────── */
async function processSkill(skill) {
  if (progress[skill.name]) {
    process.stdout.write(`  skip (cached): ${skill.name}\n`);
    return;
  }

  const meta = SKILLS_META[skill.name];
  const category = meta?.category || skill.category || "meta";

  try {
    const extracted = await callClaude(skill.name, category, skill.body || "");
    progress[skill.name] = { ...extracted, category };
    process.stdout.write(`  ✓ ${skill.name}\n`);
  } catch (e) {
    process.stdout.write(`  ✗ ${skill.name}: ${e.message}\n`);
    progress[skill.name] = null; // mark failed
  }
}

/* ─── Main loop ──────────────────────────────────────────────────── */
console.log(`\nProcessing in batches of ${BATCH_SIZE}...\n`);

for (let i = 0; i < stubs.length; i += BATCH_SIZE) {
  const batch = stubs.slice(i, i + BATCH_SIZE);
  console.log(`Batch ${Math.floor(i / BATCH_SIZE) + 1} / ${Math.ceil(stubs.length / BATCH_SIZE)}`);
  await Promise.all(batch.map(processSkill));
  saveCheckpoint();
}

/* ─── Write output ───────────────────────────────────────────────── */
const entries = Object.entries(progress).filter(([, v]) => v !== null);
console.log(`\nWriting ${entries.length} enriched entries to ${OUTPUT}`);

const lines = [
  "/* AUTO-GENERATED — do not edit manually. Run scripts/enrich-meta.mjs to regenerate. */",
  "/* Merged at runtime in src/lib/helpers.js — these entries override stubs in SKILLS_META. */",
  "",
  "export const SKILLS_META_ENRICHED = {",
];

for (const [name, extracted] of entries) {
  if (!extracted) continue;

  const { whenToUse, whenNotToUse, inputs, outputs, examples, buildPromptTemplate, category } = extracted;

  // Build fnBody: Claude should already use ${v.id}, but as safety net also
  // fix bare ${id} patterns that are missing the v. prefix.
  const inputIds = (inputs || []).map((i) => i.id);
  let fnBody = buildPromptTemplate || `Use the ${name} skill.`;
  for (const id of inputIds) {
    // Replace \${id...} → \${v.id...} only when id is not already prefixed with v.
    fnBody = fnBody.replace(new RegExp(`\\$\\{(?!v\\.)${id}(?=[\\s?|:+}])`, "g"), `\${v.${id}`);
    // Replace bare word `id` (not preceded by v.) inside the template body
    fnBody = fnBody.replace(new RegExp(`(?<![v\\.\\w])\\b${id}\\b(?![\\w"])`, "g"), `v.${id}`);
  }

  // Sanitize
  const clean = (arr) => JSON.stringify(arr || []);
  const cleanInputs = JSON.stringify(inputs || [], null, 4)
    .split("\n").map((l, i) => (i === 0 ? l : "      " + l)).join("\n");
  const cleanExamples = JSON.stringify(examples || [], null, 4)
    .split("\n").map((l, i) => (i === 0 ? l : "      " + l)).join("\n");

  lines.push(`  "${name}": {`);
  lines.push(`    category: ${JSON.stringify(category)},`);
  lines.push(`    whenToUse: ${clean(whenToUse)},`);
  lines.push(`    whenNotToUse: ${clean(whenNotToUse)},`);
  lines.push(`    inputs: ${cleanInputs},`);
  lines.push(`    outputs: ${clean(outputs)},`);
  lines.push(`    examples: ${cleanExamples},`);
  lines.push(`    buildPrompt: (v) => \`${fnBody}\`,`);
  lines.push(`  },`);
  lines.push("");
}

lines.push("};");

writeFileSync(OUTPUT, lines.join("\n"), "utf8");
console.log("Done.");
