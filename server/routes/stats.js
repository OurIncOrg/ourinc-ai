import express from "express";
import jwt from "jsonwebtoken";
import db from "../db.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";
const VALID_TYPES = ["view", "copy", "run", "download", "copy_example"];

function optionalAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (auth?.startsWith("Bearer ")) {
    try { req.user = jwt.verify(auth.slice(7), JWT_SECRET); } catch {}
  }
  next();
}

// POST /api/stats/event
router.post("/event", optionalAuth, (req, res) => {
  const { skill_name, event_type, session_id } = req.body;
  if (!skill_name || !VALID_TYPES.includes(event_type)) {
    return res.status(400).json({ error: "Invalid event" });
  }
  db.prepare(
    `INSERT INTO skill_events (skill_name, event_type, user_id, session_id) VALUES (?, ?, ?, ?)`
  ).run(skill_name, event_type, req.user?.id || null, session_id || null);
  res.json({ ok: true });
});

// GET /api/stats — aggregated counts for all skills
router.get("/", (req, res) => {
  const rows = db.prepare(`
    SELECT
      skill_name,
      SUM(CASE WHEN event_type = 'view'                        THEN 1 ELSE 0 END) AS views,
      SUM(CASE WHEN event_type IN ('copy','copy_example')      THEN 1 ELSE 0 END) AS copies,
      SUM(CASE WHEN event_type = 'run'                         THEN 1 ELSE 0 END) AS runs,
      SUM(CASE WHEN event_type = 'download'                    THEN 1 ELSE 0 END) AS downloads
    FROM skill_events
    GROUP BY skill_name
  `).all();

  const out = {};
  for (const r of rows) {
    out[r.skill_name] = { views: r.views, copies: r.copies, runs: r.runs, downloads: r.downloads };
  }
  res.json(out);
});

// GET /api/stats/top?limit=10&by=views — top N skills
router.get("/top", (req, res) => {
  const limit  = Math.min(parseInt(req.query.limit) || 10, 100);
  const by     = ["views","copies","runs","downloads"].includes(req.query.by) ? req.query.by : "views";
  const rows = db.prepare(`
    SELECT
      skill_name,
      SUM(CASE WHEN event_type = 'view'                        THEN 1 ELSE 0 END) AS views,
      SUM(CASE WHEN event_type IN ('copy','copy_example')      THEN 1 ELSE 0 END) AS copies,
      SUM(CASE WHEN event_type = 'run'                         THEN 1 ELSE 0 END) AS runs,
      SUM(CASE WHEN event_type = 'download'                    THEN 1 ELSE 0 END) AS downloads
    FROM skill_events
    GROUP BY skill_name
    ORDER BY ${by} DESC
    LIMIT ?
  `).all(limit);
  res.json(rows);
});

// GET /api/stats/:skill — single skill stats
router.get("/:skill", (req, res) => {
  const skill_name = decodeURIComponent(req.params.skill);
  const row = db.prepare(`
    SELECT
      SUM(CASE WHEN event_type = 'view'                        THEN 1 ELSE 0 END) AS views,
      SUM(CASE WHEN event_type IN ('copy','copy_example')      THEN 1 ELSE 0 END) AS copies,
      SUM(CASE WHEN event_type = 'run'                         THEN 1 ELSE 0 END) AS runs,
      SUM(CASE WHEN event_type = 'download'                    THEN 1 ELSE 0 END) AS downloads
    FROM skill_events
    WHERE skill_name = ?
  `).get(skill_name);
  res.json(row || { views: 0, copies: 0, runs: 0, downloads: 0 });
});

export default router;
