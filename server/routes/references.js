import { Router } from "express";
import https from "https";
import http from "http";
import { readFileSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const router = Router();
const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_FILE  = join(__dirname, "../../src/data/references.json");
const SKILLS_FILE = join(__dirname, "../../src/data/skills.json");

const SKILL_NAMES = JSON.parse(readFileSync(SKILLS_FILE, "utf-8"))
  .map((s) => s.name).filter(Boolean);

function loadRefs() {
  try { return JSON.parse(readFileSync(DATA_FILE, "utf-8")); }
  catch { return []; }
}

function saveRefs(refs) {
  writeFileSync(DATA_FILE, JSON.stringify(refs, null, 2), "utf-8");
}

// ── URL fetcher ────────────────────────────────────────────
function fetchPage(url, depth = 0) {
  return new Promise((resolve, reject) => {
    if (depth > 3) return reject(new Error("Too many redirects"));
    const lib = url.startsWith("https") ? https : http;
    const req = lib.get(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; OurIncBot/1.0)",
        "Accept": "text/html",
      },
      timeout: 12000,
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const next = res.headers.location.startsWith("http")
          ? res.headers.location
          : new URL(res.headers.location, url).href;
        return fetchPage(next, depth + 1).then(resolve).catch(reject);
      }
      let data = "";
      res.setEncoding("utf-8");
      res.on("data", (chunk) => {
        data += chunk;
        if (data.length > 600_000) { req.destroy(); resolve(data); }
      });
      res.on("end", () => resolve(data));
    });
    req.on("error", reject);
    req.on("timeout", () => { req.destroy(); reject(new Error("Timed out")); });
  });
}

function decode(s) {
  return (s || "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)).trim();
}

function extractMeta(html, rawUrl) {
  const title = decode(html.match(/<title[^>]*>([^<]{1,300})<\/title>/i)?.[1] || "");

  const desc = decode(
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']{1,500})/i)?.[1] ||
    html.match(/<meta[^>]+content=["']([^"']{1,500})["'][^>]+name=["']description/i)?.[1] ||
    html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']{1,500})/i)?.[1] ||
    ""
  );

  const bodyText = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .slice(0, 200_000);

  const rawEmails = bodyText.match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g) || [];
  const emails = [...new Set(rawEmails)]
    .filter((e) => !/sentry|example\.|noreply|no-reply|test@|@2x\.|\.png|\.jpg/i.test(e))
    .slice(0, 6);

  const lowerText = bodyText.toLowerCase();
  const matchedSkills = SKILL_NAMES.filter((name) =>
    lowerText.includes(name.toLowerCase())
  );

  let domain = "";
  try { domain = new URL(rawUrl).hostname.replace(/^www\./, ""); } catch {}

  return { title, description: desc, emails, matchedSkills, domain };
}

// ── Routes ──────────────────────────────────────────���──────

// GET /api/references
router.get("/", (req, res) => {
  let refs = loadRefs();
  const q     = (req.query.q || "").toLowerCase();
  const skill = req.query.skill || "";
  const page  = Math.max(1, parseInt(req.query.page) || 1);
  const limit = 12;

  if (skill) refs = refs.filter((r) => r.skill_names.includes(skill));
  if (q)     refs = refs.filter((r) =>
    r.title.toLowerCase().includes(q) ||
    r.url.toLowerCase().includes(q) ||
    r.owner_email.toLowerCase().includes(q) ||
    r.skill_names.some((s) => s.toLowerCase().includes(q))
  );

  const total = refs.length;
  const paged = refs.slice((page - 1) * limit, page * limit);
  res.json({ refs: paged, total, page, pages: Math.ceil(total / limit) });
});

// POST /api/references/fetch — scrape URL metadata
router.post("/fetch", async (req, res) => {
  const { url } = req.body || {};
  if (!url) return res.status(400).json({ error: "url required" });

  let normalUrl = url.trim();
  if (!/^https?:\/\//i.test(normalUrl)) normalUrl = "https://" + normalUrl;

  try {
    const html = await fetchPage(normalUrl);
    res.json(extractMeta(html, normalUrl));
  } catch (err) {
    res.status(422).json({ error: err.message || "Failed to fetch URL" });
  }
});

// POST /api/references — save a new reference
router.post("/", (req, res) => {
  const { url, title, description, owner_email, skill_names = [] } = req.body || {};
  if (!url || !title) return res.status(400).json({ error: "url and title required" });

  let domain = "";
  try { domain = new URL(url.trim()).hostname.replace(/^www\./, ""); } catch {}

  const newRef = {
    id: `ref-${Date.now().toString(36)}`,
    url: url.trim(),
    title: title.trim(),
    description: (description || "").trim(),
    owner_email: (owner_email || "").trim(),
    domain,
    skill_names: Array.isArray(skill_names) ? skill_names : [],
    submitted_by: null,
    created_at: new Date().toISOString(),
  };

  const refs = loadRefs();
  refs.unshift(newRef);
  saveRefs(refs);

  res.status(201).json(newRef);
});

// DELETE /api/references/:id
router.delete("/:id", (req, res) => {
  const refs = loadRefs();
  const idx  = refs.findIndex((r) => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });
  refs.splice(idx, 1);
  saveRefs(refs);
  res.json({ ok: true });
});

export default router;
