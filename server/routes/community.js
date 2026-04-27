import { Router } from "express";
import jwt from "jsonwebtoken";
import db from "../db.js";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

function requireAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) return res.status(401).json({ error: "Auth required" });
  try {
    req.user = jwt.verify(auth.slice(7), JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

function optionalAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (auth?.startsWith("Bearer ")) {
    try { req.user = jwt.verify(auth.slice(7), JWT_SECRET); } catch {}
  }
  next();
}

function formatUser(userId) {
  const u = db.prepare("SELECT name FROM users WHERE id=?").get(userId);
  return u ? { id: userId, name: u.name } : { id: userId, name: "Unknown" };
}

/* ── QUESTIONS ──────────────────────────────────────────────────────── */

// GET /api/community/questions?skill=&lang=en&limit=20&offset=0
router.get("/questions", (req, res) => {
  const { skill, lang, limit = 20, offset = 0 } = req.query;
  const lim = Math.min(parseInt(limit) || 20, 50);
  const off = parseInt(offset) || 0;

  let where = "1=1";
  const params = [];
  if (skill) { where += " AND skill_name=?"; params.push(skill); }
  if (lang)  { where += " AND lang=?";       params.push(lang); }

  const rows = db.prepare(`
    SELECT q.*, u.name AS author_name
    FROM questions q JOIN users u ON u.id = q.user_id
    WHERE ${where}
    ORDER BY q.created_at DESC
    LIMIT ? OFFSET ?
  `).all(...params, lim, off);

  const total = db.prepare(`SELECT COUNT(*) AS n FROM questions WHERE ${where}`).get(...params);
  res.json({ questions: rows, total: total.n });
});

// GET /api/community/questions/:id — with answers
router.get("/questions/:id", (req, res) => {
  const q = db.prepare(`
    SELECT q.*, u.name AS author_name
    FROM questions q JOIN users u ON u.id = q.user_id
    WHERE q.id = ?
  `).get(req.params.id);
  if (!q) return res.status(404).json({ error: "Not found" });

  const answers = db.prepare(`
    SELECT a.*, u.name AS author_name
    FROM answers a JOIN users u ON u.id = a.user_id
    WHERE a.question_id = ?
    ORDER BY a.accepted DESC, a.votes DESC, a.created_at ASC
  `).all(q.id);

  res.json({ ...q, answers });
});

// POST /api/community/questions
router.post("/questions", requireAuth, (req, res) => {
  const { body, skill_name, lang = "en" } = req.body;
  if (!body?.trim()) return res.status(400).json({ error: "body required" });

  const info = db.prepare(
    "INSERT INTO questions (user_id, skill_name, body, lang) VALUES (?, ?, ?, ?)"
  ).run(req.user.id, skill_name || null, body.trim(), lang);

  res.json({ id: info.lastInsertRowid });
});

/* ── ANSWERS ─────────────────────────────────────────────────────────── */

// POST /api/community/questions/:id/answers
router.post("/questions/:id/answers", requireAuth, (req, res) => {
  const q = db.prepare("SELECT id FROM questions WHERE id=?").get(req.params.id);
  if (!q) return res.status(404).json({ error: "Question not found" });

  const { body, lang = "en" } = req.body;
  if (!body?.trim()) return res.status(400).json({ error: "body required" });

  const info = db.prepare(
    "INSERT INTO answers (question_id, user_id, body, lang) VALUES (?, ?, ?, ?)"
  ).run(q.id, req.user.id, body.trim(), lang);

  db.prepare("UPDATE questions SET answer_count = answer_count + 1 WHERE id=?").run(q.id);
  res.json({ id: info.lastInsertRowid });
});

// POST /api/community/answers/:id/accept
router.post("/answers/:id/accept", requireAuth, (req, res) => {
  const answer = db.prepare(`
    SELECT a.id, a.question_id, q.user_id AS question_owner
    FROM answers a JOIN questions q ON q.id = a.question_id
    WHERE a.id = ?
  `).get(req.params.id);

  if (!answer) return res.status(404).json({ error: "Answer not found" });
  if (answer.question_owner !== req.user.id) return res.status(403).json({ error: "Only question author can accept" });

  db.prepare("UPDATE answers SET accepted=0 WHERE question_id=?").run(answer.question_id);
  db.prepare("UPDATE answers SET accepted=1 WHERE id=?").run(answer.id);
  res.json({ ok: true });
});

/* ── POST COMMENTS ────────────────────────────────────────────────────── */

// GET /api/community/comments/:slug
router.get("/comments/:slug", (req, res) => {
  const rows = db.prepare(`
    SELECT c.id, c.parent_id, c.body, c.lang, c.created_at, u.name AS author_name
    FROM post_comments c JOIN users u ON u.id = c.user_id
    WHERE c.post_slug = ?
    ORDER BY c.created_at ASC
  `).all(req.params.slug);

  // Nest replies under parents
  const top = [], byId = {};
  for (const r of rows) { byId[r.id] = { ...r, replies: [] }; }
  for (const r of rows) {
    if (r.parent_id && byId[r.parent_id]) byId[r.parent_id].replies.push(byId[r.id]);
    else top.push(byId[r.id]);
  }

  res.json(top);
});

// POST /api/community/comments/:slug
router.post("/comments/:slug", requireAuth, (req, res) => {
  const { body, lang = "en", parent_id } = req.body;
  if (!body?.trim()) return res.status(400).json({ error: "body required" });

  const info = db.prepare(
    "INSERT INTO post_comments (post_slug, user_id, parent_id, body, lang) VALUES (?, ?, ?, ?, ?)"
  ).run(req.params.slug, req.user.id, parent_id || null, body.trim(), lang);

  res.json({ id: info.lastInsertRowid });
});

export default router;
