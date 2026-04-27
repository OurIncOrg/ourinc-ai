/**
 * Matched Skills — workflow-pairing algorithm.
 *
 * Different from related.js (semantic similarity).
 * This finds skills you'd use *together* in a workflow:
 *  - same business context (whenToUse overlap)
 *  - output-feeds-input compatibility
 *  - complementary categories preferred over same category
 */
import { INDEX } from "./helpers.js";

const STOPWORDS = new Set([
  "a","an","the","and","or","of","in","to","for","with","on","at","by","from",
  "use","using","used","build","create","make","get","set","run","add","new",
  "your","my","our","their","its","this","that","these","those","it","is","are",
  "be","can","will","would","should","how","what","when","where","which","who",
  "skill","claude","ai","tool","mode","style","task","tasks","based","given",
  "provide","generate","help","work","working","into","per","up","out","over",
  "content","document","draft","report","plan","list","summary","text","write",
  "written","output","result","results","process","structured","specific","key",
]);

// Category groups — skills in the same group are "field siblings"
const CAT_GROUP = {
  writing: "craft", reading: "craft", design: "craft", engineering: "craft",
  marketing: "fields", finance: "fields", legal: "fields", hr: "fields",
  sales: "fields", product: "fields", operations: "fields", research: "fields",
  healthcare: "fields", education: "fields", media: "fields",
  personal: "lifestyle", concierge: "lifestyle",
  meta: "meta",
};

// Manually defined high-value cross-category pairings (bidirectional)
const PAIR_BONUS = [
  ["writing",     "design"],
  ["writing",     "marketing"],
  ["writing",     "hr"],
  ["writing",     "education"],
  ["writing",     "media"],
  ["research",    "writing"],
  ["research",    "finance"],
  ["research",    "marketing"],
  ["engineering", "product"],
  ["engineering", "design"],
  ["sales",       "marketing"],
  ["legal",       "finance"],
  ["hr",          "operations"],
  ["finance",     "operations"],
  ["healthcare",  "writing"],
  ["media",       "marketing"],
];
const PAIR_SET = new Set(
  PAIR_BONUS.flatMap(([a, b]) => [`${a}|${b}`, `${b}|${a}`])
);

function tokenize(str) {
  if (!str) return [];
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/[\s-]+/)
    .filter((t) => t.length > 2 && !STOPWORDS.has(t));
}

function tokSet(arr) {
  if (!Array.isArray(arr)) return new Set();
  return new Set(arr.flatMap((s) => tokenize(String(s))));
}

function overlap(a, b) {
  let n = 0;
  for (const t of a) if (b.has(t)) n++;
  return n;
}

function matchScore(a, b) {
  if (a.name === b.name) return 0;

  // Build token sets per field
  const aWhen = tokSet(a.whenToUse);
  const bWhen = tokSet(b.whenToUse);
  const aOut  = tokSet(a.outputs);
  const bOut  = tokSet(b.outputs);
  const aInp  = tokSet(a.inputs?.map((i) => i.label + " " + (i.placeholder || "")));
  const bInp  = tokSet(b.inputs?.map((i) => i.label + " " + (i.placeholder || "")));

  let s = 0;

  // Same use-case context — strong signal for "often used together"
  s += overlap(aWhen, bWhen) * 4;

  // A's output feeds B's input (sequential workflow A → B)
  s += overlap(aOut, bInp) * 5;

  // B's output feeds A's input (sequential workflow B → A)
  s += overlap(bOut, aInp) * 5;

  // General description context overlap (weak)
  const aDesc = tokSet([a.description]);
  const bDesc = tokSet([b.description]);
  s += overlap(aDesc, bDesc) * 1;

  // Penalise identical category (prefer complementary variety)
  if (a.category === b.category) s = Math.max(0, s - 4);

  // Bonus for pre-defined complementary category pairs
  if (PAIR_SET.has(`${a.category}|${b.category}`)) s += 5;

  // Softer bonus for same category group (e.g. both in "fields")
  if (
    a.category !== b.category &&
    CAT_GROUP[a.category] === CAT_GROUP[b.category]
  ) s += 2;

  return s;
}

const THRESHOLD = 6;
const TOP_N = 4;

export const MATCHED = (() => {
  const out = {};
  for (const skill of INDEX) {
    const candidates = INDEX
      .filter((s) => s.name !== skill.name)
      .map((s) => ({ skill: s, score: matchScore(skill, s) }))
      .filter((c) => c.score >= THRESHOLD)
      .sort((a, b) => b.score - a.score)
      .slice(0, TOP_N)
      .map((c) => c.skill);
    if (candidates.length >= 2) out[skill.name] = candidates;
  }
  return out;
})();

export function getMatched(skillName, n = TOP_N) {
  return (MATCHED[skillName] || []).slice(0, n);
}
