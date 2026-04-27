import skillsData from "../data/skills.json";
import { CATEGORIES, SKILLS_META } from "../data/meta.js";
import { SKILLS_META_ENRICHED } from "../data/meta-enriched.js";

// Enriched entries override stubs; base meta wins over enriched for fully-authored skills
const MERGED_META = { ...SKILLS_META };
for (const [name, enriched] of Object.entries(SKILLS_META_ENRICHED)) {
  const base = SKILLS_META[name];
  if (base && base.inputs.length === 0 && base.examples.length === 0) {
    MERGED_META[name] = { ...base, ...enriched };
  }
}

export { CATEGORIES, SKILLS_META };

export function shortDesc(d) {
  if (!d) return "";
  const cleaned = d.replace(/^["']|["']$/g, "").trim();
  const dot = cleaned.indexOf(". ");
  if (dot > 40 && dot < 200) return cleaned.slice(0, dot + 1);
  return cleaned.length > 200 ? cleaned.slice(0, 200).trimEnd() + "…" : cleaned;
}

export function downloadText(filename, text, mime = "text/markdown") {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);
}

export function buildSkillMd(skill) {
  const fm = `---\nname: ${skill.name}\ndescription: ${JSON.stringify(skill.description)}\n---\n\n`;
  return fm + skill.body;
}

export function defaultsFor(skill) {
  const meta = MERGED_META[skill.name];
  if (!meta) return {};
  const out = {};
  for (const inp of meta.inputs || []) {
    if (inp.default !== undefined) out[inp.id] = inp.default;
    else if (inp.type === "multi") out[inp.id] = [];
    else out[inp.id] = "";
  }
  return out;
}

// Merge raw skill data with rich metadata
export const INDEX = skillsData.map((s) => {
  const meta = MERGED_META[s.name] || {};
  return {
    ...s,
    category: meta.category || "meta",
    tagline: meta.tagline || shortDesc(s.description),
    whenToUse: meta.whenToUse || [],
    whenNotToUse: meta.whenNotToUse || [],
    inputs: meta.inputs || [],
    outputs: meta.outputs || [],
    examples: meta.examples || [],
    buildPrompt: meta.buildPrompt || (() => ""),
  };
});

export const TOTAL_SKILLS = skillsData.length;

export function composePrompt(basePrompt, selectedModifiers) {
  const active = selectedModifiers.filter(Boolean);
  if (!active.length) return basePrompt;

  const contexts = active.map((m) => m.systemContext).filter(Boolean);
  const constraints = active.map((m) => m.outputConstraints).filter(Boolean);

  const parts = [];
  if (contexts.length) parts.push("Context:\n" + contexts.join("\n\n"));
  parts.push(basePrompt);
  if (constraints.length) parts.push("Output requirements:\n" + constraints.join("\n"));

  return parts.join("\n\n---\n\n");
}
