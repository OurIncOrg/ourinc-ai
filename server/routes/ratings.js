import { Router } from "express";
import jwt from "jsonwebtoken";
import db from "../db.js";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-in-production";

function requireAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) return res.status(401).json({ error: "Unauthorized" });
  try {
    req.user = jwt.verify(auth.slice(7), JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

function skillStats(skillName) {
  return db.prepare(`
    SELECT ROUND(AVG(rating), 2) AS avg, COUNT(*) AS count
    FROM skill_ratings WHERE skill_name = ?
  `).get(skillName);
}

// GET /api/ratings — aggregate stats for all skills
router.get("/", (_req, res) => {
  const rows = db.prepare(`
    SELECT skill_name,
           ROUND(AVG(rating), 2) AS avg,
           COUNT(*) AS count
    FROM skill_ratings
    GROUP BY skill_name
  `).all();

  const stats = {};
  for (const r of rows) stats[r.skill_name] = { avg: r.avg, count: r.count };
  res.json(stats);
});

// GET /api/ratings/my — authenticated user's ratings
router.get("/my", requireAuth, (req, res) => {
  const rows = db.prepare("SELECT skill_name, rating FROM skill_ratings WHERE user_id = ?")
    .all(req.user.id);
  const mine = {};
  for (const r of rows) mine[r.skill_name] = r.rating;
  res.json(mine);
});

// POST /api/ratings/:skill — rate (upsert)
router.post("/:skill", requireAuth, (req, res) => {
  const skill = decodeURIComponent(req.params.skill);
  const rating = parseInt(req.body?.rating);
  if (!rating || rating < 1 || rating > 5)
    return res.status(400).json({ error: "rating must be 1–5" });

  db.prepare(`
    INSERT INTO skill_ratings (user_id, skill_name, rating, updated_at)
    VALUES (?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(user_id, skill_name)
    DO UPDATE SET rating = excluded.rating, updated_at = CURRENT_TIMESTAMP
  `).run(req.user.id, skill, rating);

  const s = skillStats(skill);
  res.json({ avg: s.avg, count: s.count, myRating: rating });
});

// DELETE /api/ratings/:skill — remove rating
router.delete("/:skill", requireAuth, (req, res) => {
  const skill = decodeURIComponent(req.params.skill);
  db.prepare("DELETE FROM skill_ratings WHERE user_id = ? AND skill_name = ?")
    .run(req.user.id, skill);

  const s = skillStats(skill);
  res.json({ avg: s.avg || 0, count: s.count || 0, myRating: 0 });
});

export default router;
