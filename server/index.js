import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

// Load .env before other imports
try {
  const envPath = join(dirname(fileURLToPath(import.meta.url)), "../.env");
  const lines = readFileSync(envPath, "utf-8").split("\n");
  for (const line of lines) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
  }
} catch { /* .env is optional */ }

import express from "express";
import cors from "cors";
import authRouter from "./routes/auth.js";
import ratingsRouter from "./routes/ratings.js";
import referencesRouter from "./routes/references.js";
import statsRouter from "./routes/stats.js";
import skillsRouter from "./routes/skills.js";
import mcpRouter from "./routes/mcp.js";
import newsletterRouter from "./routes/newsletter.js";
import stripeRouter from "./routes/stripe.js";
import newsRouter from "./routes/news.js";
import learnRouter from "./routes/learn.js";
import communityRouter from "./routes/community.js";
import { startCron, runWeeklyNewsletter, runDailyNewsletter, fetchAndIngestNews } from "./cron.js";

const app = express();
const PORT = process.env.API_PORT || 3001;

// Stripe webhook needs raw body — must come before express.json()
app.use("/api/stripe/webhook", express.raw({ type: "application/json" }));

app.use(cors({ origin: ["http://localhost:3000", "http://127.0.0.1:3000"] }));
app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/ratings", ratingsRouter);
app.use("/api/references", referencesRouter);
app.use("/api/stats", statsRouter);
app.use("/api/skills", skillsRouter);
app.use("/api/mcp", mcpRouter);
app.use("/api/newsletter", newsletterRouter);
app.use("/api/stripe", stripeRouter);
app.use("/api/news", newsRouter);
app.use("/api/learn", learnRouter);
app.use("/api/community", communityRouter);

// Manual trigger endpoints for testing (dev only)
if (process.env.NODE_ENV !== "production") {
  app.post("/api/admin/send-weekly", async (req, res) => {
    try { await runWeeklyNewsletter(); res.json({ ok: true }); }
    catch (e) { res.status(500).json({ error: e.message }); }
  });
  app.post("/api/admin/send-daily", async (req, res) => {
    try { await runDailyNewsletter(); res.json({ ok: true }); }
    catch (e) { res.status(500).json({ error: e.message }); }
  });
  app.post("/api/admin/fetch-news", async (req, res) => {
    try { const n = await fetchAndIngestNews(); res.json({ ok: true, ingested: n }); }
    catch (e) { res.status(500).json({ error: e.message }); }
  });
}

app.listen(PORT, () => {
  console.log(`🚀  API server → http://localhost:${PORT}`);
  if (process.env.NODE_ENV !== "production") {
    console.log("   Running in dev mode — verification codes logged to console");
  }
  startCron();
});
