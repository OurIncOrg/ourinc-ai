import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { Router } from "express";

const __dir = dirname(fileURLToPath(import.meta.url));
const RAW   = JSON.parse(readFileSync(join(__dir, "../../src/data/skills.json"), "utf8"));

// Strip the YAML-block-scalar pipe and tidy descriptions for API consumers
function cleanDesc(raw = "") {
  return raw.replace(/^\s*\|\s*/m, "").replace(/\n/g, " ").trim().slice(0, 200);
}

function toSlug(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function skillUrl(s, base = "https://skills.ourinc.com") {
  return `${base}/skills/${toSlug(s.category)}/${toSlug(s.name)}`;
}

// Lightweight summary (no body) for the list endpoint
function summarise(s) {
  return {
    name: s.name,
    category: s.category,
    description: cleanDesc(s.description),
    url: skillUrl(s),
  };
}

const router = Router();

// GET /api/skills — full catalog (summary, no body)
router.get("/", (req, res) => {
  const { category, q, limit } = req.query;
  let skills = RAW;

  if (category) skills = skills.filter(s => s.category === category);
  if (q) {
    const lq = q.toLowerCase();
    skills = skills.filter(s =>
      s.name.toLowerCase().includes(lq) ||
      (s.description || "").toLowerCase().includes(lq)
    );
  }
  const cap = Math.min(Number(limit) || 622, 622);
  skills = skills.slice(0, cap);

  res.json({
    total: skills.length,
    skills: skills.map(summarise),
  });
});

// GET /api/skills/categories — list all categories
router.get("/categories", (_req, res) => {
  const counts = {};
  for (const s of RAW) counts[s.category] = (counts[s.category] || 0) + 1;
  res.json(Object.entries(counts).map(([name, count]) => ({ name, count })));
});

// GET /api/skills/:name — full skill including body (the SKILL.md content)
router.get("/:name", (req, res) => {
  const skill = RAW.find(s => s.name === req.params.name);
  if (!skill) return res.status(404).json({ error: "Skill not found" });
  res.json({
    name: skill.name,
    category: skill.category,
    description: cleanDesc(skill.description),
    url: skillUrl(skill),
    body: skill.body,           // full SKILL.md content
    path: skill.path,
  });
});

export default router;
