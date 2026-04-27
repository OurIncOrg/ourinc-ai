import { Router } from "express";
import db from "../db.js";

const router = Router();

// GET /api/news?lang=en&country=SA&industry=fintech&limit=20&offset=0
router.get("/", (req, res) => {
  const { lang = "en", country, industry, limit = 20, offset = 0 } = req.query;
  const lim = Math.min(parseInt(limit) || 20, 50);
  const off = parseInt(offset) || 0;

  let where = "n.status = 'published'";
  const params = [];

  if (country) {
    where += ` AND json_each.value = ?`;
    // handled via JSON filter below
  }

  // Build query with optional JSON country filter
  let query;
  if (country) {
    query = `
      SELECT n.id, n.title, n.original_url, n.image_url, n.published_at,
             n.summary_${lang} AS summary, n.mena_relevance, n.country_tags, n.industry_tags,
             s.name AS source_name
      FROM news_items n
      LEFT JOIN news_sources s ON s.id = n.source_id
      WHERE n.status = 'published'
        AND EXISTS (
          SELECT 1 FROM json_each(n.country_tags) je WHERE je.value = ?
        )
      ORDER BY n.published_at DESC
      LIMIT ? OFFSET ?
    `;
    params.push(country.toUpperCase(), lim, off);
  } else if (industry) {
    query = `
      SELECT n.id, n.title, n.original_url, n.image_url, n.published_at,
             n.summary_${lang} AS summary, n.mena_relevance, n.country_tags, n.industry_tags,
             s.name AS source_name
      FROM news_items n
      LEFT JOIN news_sources s ON s.id = n.source_id
      WHERE n.status = 'published'
        AND EXISTS (
          SELECT 1 FROM json_each(n.industry_tags) je WHERE je.value = ?
        )
      ORDER BY n.published_at DESC
      LIMIT ? OFFSET ?
    `;
    params.push(industry, lim, off);
  } else {
    query = `
      SELECT n.id, n.title, n.original_url, n.image_url, n.published_at,
             n.summary_${lang} AS summary, n.mena_relevance, n.country_tags, n.industry_tags,
             s.name AS source_name
      FROM news_items n
      LEFT JOIN news_sources s ON s.id = n.source_id
      WHERE n.status = 'published'
      ORDER BY n.published_at DESC
      LIMIT ? OFFSET ?
    `;
    params.push(lim, off);
  }

  const rows = db.prepare(query).all(...params);
  const total = db.prepare("SELECT COUNT(*) AS n FROM news_items WHERE status='published'").get();

  res.json({ items: rows, total: total.n, offset: off, limit: lim });
});

// GET /api/news/:id
router.get("/:id", (req, res) => {
  const { lang = "en" } = req.query;
  const item = db.prepare(`
    SELECT n.*, n.summary_${lang} AS summary, s.name AS source_name
    FROM news_items n LEFT JOIN news_sources s ON s.id = n.source_id
    WHERE n.id = ? AND n.status = 'published'
  `).get(req.params.id);

  if (!item) return res.status(404).json({ error: "Not found" });
  res.json(item);
});

// GET /api/news/sources — list active sources
router.get("/meta/sources", (req, res) => {
  res.json(db.prepare("SELECT id, name, language, country_codes FROM news_sources WHERE active=1").all());
});

// POST /api/news/:id/approve — admin approve draft
router.post("/:id/approve", (req, res) => {
  db.prepare("UPDATE news_items SET status='published' WHERE id=?").run(req.params.id);
  res.json({ ok: true });
});

// POST /api/news/:id/reject — admin reject
router.post("/:id/reject", (req, res) => {
  db.prepare("UPDATE news_items SET status='rejected' WHERE id=?").run(req.params.id);
  res.json({ ok: true });
});

// GET /api/news/admin/queue — draft items for review
router.get("/admin/queue", (req, res) => {
  const items = db.prepare(`
    SELECT n.id, n.title, n.original_url, n.published_at, n.summary_en, n.mena_relevance,
           n.country_tags, n.industry_tags, s.name AS source_name
    FROM news_items n LEFT JOIN news_sources s ON s.id = n.source_id
    WHERE n.status = 'draft'
    ORDER BY n.created_at DESC LIMIT 50
  `).all();
  res.json(items);
});

export default router;
