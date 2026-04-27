import { INDEX } from "./helpers.js";

function toSlug(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** URL segments for a skill: [category-slug, name-slug] */
export function skillPathToSegments(path) {
  const skill = INDEX.find((s) => s.path === path);
  if (!skill) return path.replace(/^\.\//, "").replace(/\.md$/, "").split("/");
  return [toSlug(skill.category), toSlug(skill.name)];
}

/** Find a skill from URL segments [category, name] */
export function segmentsToSkill(segments) {
  const [catSlug, nameSlug] = segments;
  if (!nameSlug) return null;
  return (
    INDEX.find(
      (s) => toSlug(s.name) === nameSlug && toSlug(s.category) === catSlug
    ) ||
    INDEX.find((s) => toSlug(s.name) === nameSlug) ||
    null
  );
}

/** Canonical URL for a skill. */
export function skillUrl(skill) {
  return `/skills/${toSlug(skill.category)}/${toSlug(skill.name)}`;
}
