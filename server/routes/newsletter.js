import { Router } from "express";
import crypto from "crypto";
import db from "../db.js";
import { sendConfirmEmail, sendRunResult } from "../services/newsletter-sender.js";

const router = Router();

// POST /api/newsletter/subscribe
router.post("/subscribe", async (req, res) => {
  const { email, name, industry = "general" } = req.body;
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Valid email required" });
  }

  const confirmToken = crypto.randomBytes(24).toString("hex");

  try {
    const existing = db.prepare("SELECT id, confirmed, unsubscribed_at FROM subscribers WHERE email = ?").get(email);

    if (existing) {
      if (existing.confirmed && !existing.unsubscribed_at) {
        return res.json({ status: "already_subscribed" });
      }
      // Re-subscribe or re-confirm
      db.prepare(
        "UPDATE subscribers SET name=?, industry=?, confirm_token=?, unsubscribed_at=NULL, confirmed=0 WHERE email=?"
      ).run(name || existing.name, industry, confirmToken, email);
    } else {
      db.prepare(
        "INSERT INTO subscribers (email, name, industry, confirm_token) VALUES (?, ?, ?, ?)"
      ).run(email, name || null, industry, confirmToken);
    }

    await sendConfirmEmail(email, name, confirmToken);
    res.json({ status: "confirm_sent" });
  } catch (err) {
    console.error("Subscribe error:", err);
    res.status(500).json({ error: "Failed to subscribe" });
  }
});

// GET /api/newsletter/confirm/:token
router.get("/confirm/:token", (req, res) => {
  const sub = db.prepare("SELECT id FROM subscribers WHERE confirm_token = ? AND confirmed = 0").get(req.params.token);
  if (!sub) {
    return res.status(400).send(`
      <html><body style="font-family:system-ui;text-align:center;padding:60px">
        <p style="color:#ef4444">Invalid or already used confirmation link.</p>
      </body></html>
    `);
  }

  db.prepare("UPDATE subscribers SET confirmed=1, confirm_token=NULL WHERE id=?").run(sub.id);

  const siteUrl = process.env.SITE_URL || "http://localhost:3000";
  res.send(`
    <html><head><meta http-equiv="refresh" content="3;url=${siteUrl}"></head>
    <body style="font-family:system-ui;text-align:center;padding:60px;background:#f8fafc">
      <h2 style="color:#14b8a6">You're subscribed!</h2>
      <p style="color:#334155">First issue arrives Tuesday morning Riyadh time. Redirecting…</p>
    </body></html>
  `);
});

// GET /api/newsletter/unsubscribe
router.get("/unsubscribe", (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).send("Missing email");

  db.prepare("UPDATE subscribers SET unsubscribed_at=CURRENT_TIMESTAMP WHERE email=?").run(email);
  res.send(`
    <html><body style="font-family:system-ui;text-align:center;padding:60px;background:#f8fafc">
      <h2 style="color:#0f172a">Unsubscribed</h2>
      <p style="color:#64748b">You've been removed from the list. No hard feelings.</p>
    </body></html>
  `);
});

// POST /api/newsletter/capture-run  — called after a skill run in the browser
router.post("/capture-run", async (req, res) => {
  const { email, skillSlug, resultText, sendEmail = true, subscribe = false, industry = "general", name } = req.body;

  if (!email || !skillSlug) {
    return res.status(400).json({ error: "email and skillSlug required" });
  }

  let subscriberId = null;
  const sub = db.prepare("SELECT id FROM subscribers WHERE email=?").get(email);

  if (sub) {
    subscriberId = sub.id;
  } else if (subscribe) {
    const confirmToken = crypto.randomBytes(24).toString("hex");
    const info = db.prepare(
      "INSERT INTO subscribers (email, name, industry, confirm_token) VALUES (?, ?, ?, ?)"
    ).run(email, name || null, industry, confirmToken);
    subscriberId = info.lastInsertRowid;
    try { await sendConfirmEmail(email, name, confirmToken); } catch {}
  }

  db.prepare(
    "INSERT INTO skill_run_captures (subscriber_id, email, skill_slug, result_text, emailed) VALUES (?, ?, ?, ?, ?)"
  ).run(subscriberId, email, skillSlug, resultText || null, sendEmail ? 1 : 0);

  if (sendEmail && resultText) {
    try {
      await sendRunResult(email, skillSlug, resultText);
      return res.json({ status: "sent" });
    } catch (err) {
      console.error("Run result email error:", err);
      return res.status(500).json({ error: "Saved but email failed" });
    }
  }

  res.json({ status: "captured" });
});

// GET /api/newsletter/stats — quick admin overview
router.get("/stats", (req, res) => {
  const total = db.prepare("SELECT COUNT(*) as n FROM subscribers WHERE confirmed=1 AND unsubscribed_at IS NULL").get();
  const byIndustry = db.prepare(
    "SELECT industry, COUNT(*) as n FROM subscribers WHERE confirmed=1 AND unsubscribed_at IS NULL GROUP BY industry"
  ).all();
  const byTier = db.prepare(
    "SELECT tier, COUNT(*) as n FROM subscribers WHERE confirmed=1 AND unsubscribed_at IS NULL GROUP BY tier"
  ).all();
  const lastIssue = db.prepare("SELECT subject, sent_at, recipient_count FROM newsletter_issues ORDER BY sent_at DESC LIMIT 1").get();

  res.json({ total: total.n, byIndustry, byTier, lastIssue });
});

export default router;
