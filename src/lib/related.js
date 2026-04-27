import { INDEX } from "./helpers.js";

const STOPWORDS = new Set([
  "a","an","the","and","or","of","in","to","for","with","on","at","by","from",
  "use","using","used","build","create","make","get","set","run","add","new",
  "your","my","our","their","its","this","that","these","those","it","is","are",
  "be","can","will","would","should","how","what","when","where","which","who",
  "skill","claude","ai","tool","mode","style","task","tasks","based","given",
  "provide","generate","help","work","working","into","per","up","out","over",
]);

function tokenize(str) {
  if (!str) return [];
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/[\s-]+/)
    .filter((t) => t.length > 2 && !STOPWORDS.has(t));
}

function intersectionSize(a, b) {
  let count = 0;
  for (const t of a) if (b.has(t)) count++;
  return count;
}

function score(a, b) {
  const aToks = new Set(tokenize(a.name));
  const bToks = new Set(tokenize(b.name));
  const aDesc = new Set(tokenize(a.description || ""));
  const bDesc = new Set(tokenize(b.description || ""));

  let s = 0;
  // name × name overlap is the strongest signal
  s += intersectionSize(aToks, bToks) * 5;
  // each name token that appears in the other's description
  s += intersectionSize(aToks, bDesc) * 3;
  s += intersectionSize(bToks, aDesc) * 3;
  // description × description overlap
  s += intersectionSize(aDesc, bDesc) * 2;
  // same category flat bonus
  if (a.category === b.category) s += 3;

  return s;
}

const THRESHOLD = 5;
const TOP_N = 5;

// Computed once at module load
export const RELATED = (() => {
  const out = {};
  for (const skill of INDEX) {
    const candidates = INDEX
      .filter((s) => s.name !== skill.name)
      .map((s) => ({ skill: s, score: score(skill, s) }))
      .filter((c) => c.score >= THRESHOLD)
      .sort((a, b) => b.score - a.score)
      .slice(0, TOP_N)
      .map((c) => c.skill);
    if (candidates.length >= 2) out[skill.name] = candidates;
  }
  return out;
})();

export function getRelated(skillName, n = TOP_N) {
  return (RELATED[skillName] || []).slice(0, n);
}
