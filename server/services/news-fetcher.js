import Anthropic from "@anthropic-ai/sdk";
import db from "../db.js";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const DEFAULT_SOURCES = [
  { name: "TechCrunch AI",         rss_url: "https://techcrunch.com/category/artificial-intelligence/feed/",  language: "en", country_codes: "[]" },
  { name: "MIT Technology Review",  rss_url: "https://www.technologyreview.com/feed/",                         language: "en", country_codes: "[]" },
  { name: "The Verge AI",           rss_url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", language: "en", country_codes: "[]" },
  { name: "VentureBeat AI",         rss_url: "https://venturebeat.com/category/ai/feed/",                      language: "en", country_codes: "[]" },
  { name: "Wamda",                  rss_url: "https://www.wamda.com/feed",                                     language: "en", country_codes: "[\"SA\",\"AE\",\"EG\",\"JO\",\"LB\"]" },
  { name: "Magnitt",                rss_url: "https://magnitt.com/feed",                                       language: "en", country_codes: "[\"SA\",\"AE\",\"EG\",\"KW\",\"QA\"]" },
  { name: "ArabTechies",            rss_url: "https://arabtechies.net/feed",                                   language: "ar", country_codes: "[\"SA\",\"AE\",\"EG\"]" },
  { name: "Zawya Tech",             rss_url: "https://www.zawya.com/en/rss/technology",                        language: "en", country_codes: "[\"SA\",\"AE\",\"EG\",\"KW\",\"QA\",\"BH\",\"OM\"]" },
];

function seedDefaultSources() {
  for (const s of DEFAULT_SOURCES) {
    const exists = db.prepare("SELECT id FROM news_sources WHERE rss_url=?").get(s.rss_url);
    if (!exists) {
      db.prepare(
        "INSERT INTO news_sources (name, url, rss_url, language, country_codes) VALUES (?, ?, ?, ?, ?)"
      ).run(s.name, s.rss_url.replace("/feed", "").replace("/rss", ""), s.rss_url, s.language, s.country_codes);
    }
  }
}

async function fetchRSS(rssUrl) {
  const res = await fetch(rssUrl, {
    headers: { "User-Agent": "OurInc-AI-News/1.0" },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`RSS fetch failed: ${res.status}`);
  const xml = await res.text();
  return parseRSSItems(xml);
}

function parseRSSItems(xml) {
  const items = [];
  const itemRegex = /<item[^>]*>([\s\S]*?)<\/item>/gi;
  let match;
  while ((match = itemRegex.exec(xml)) !== null) {
    const block = match[1];
    const title = stripCdata(extractTag(block, "title"));
    const link = extractTag(block, "link") || extractTag(block, "guid");
    const pubDate = extractTag(block, "pubDate");
    const description = stripCdata(extractTag(block, "description") || extractTag(block, "content:encoded") || "");
    const imageUrl = extractImage(block, description);
    if (title && link) {
      items.push({ title, link, pubDate, description: description.slice(0, 500), imageUrl });
    }
  }
  return items.slice(0, 20);
}

function extractTag(xml, tag) {
  const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return m ? m[1].trim() : "";
}

function stripCdata(str) {
  return str.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]+>/g, " ").trim();
}

function extractImage(block, description) {
  const m = block.match(/https?:\/\/[^\s"'<>]+\.(?:jpg|jpeg|png|webp)/i)
    || description.match(/https?:\/\/[^\s"'<>]+\.(?:jpg|jpeg|png|webp)/i);
  return m ? m[0] : null;
}

async function summarizeItem(item, sourceName) {
  const prompt = `You are summarizing an AI news article for a MENA business audience.

Article title: "${item.title}"
Source: ${sourceName}
Excerpt: "${item.description}"

Respond with valid JSON only:
{
  "summary_en": "3-sentence English summary. Last sentence: why this matters to MENA/Arab businesses specifically.",
  "summary_ar": "نفس الملخص بالعربية الفصحى في 3 جمل. الجملة الأخيرة: لماذا يهم هذا الأعمال في منطقة الشرق الأوسط.",
  "summary_fr": "Résumé de 3 phrases en français. Dernière phrase: pourquoi c'est important pour les entreprises MENA.",
  "mena_relevance": "one sentence on specific MENA relevance (regulations, companies, use cases)",
  "country_tags": ["2-letter ISO codes of Arab countries directly mentioned or most affected, max 4"],
  "industry_tags": ["relevant industries from: fintech, retail, healthcare, hr, logistics, legal, realestate, government, general"]
}`;

  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 800,
    system: "You return only valid JSON. No markdown, no commentary.",
    messages: [{ role: "user", content: prompt }],
  });

  const raw = message.content[0].text.trim();
  const jsonStart = raw.indexOf("{");
  const jsonEnd = raw.lastIndexOf("}");
  return JSON.parse(raw.slice(jsonStart, jsonEnd + 1));
}

export async function fetchAndIngestNews() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn("⚠️  ANTHROPIC_API_KEY not set — news fetcher disabled");
    return;
  }

  seedDefaultSources();
  const sources = db.prepare("SELECT * FROM news_sources WHERE active=1").all();
  let ingested = 0;

  for (const source of sources) {
    try {
      console.log(`  📡  Fetching ${source.name}…`);
      const items = await fetchRSS(source.rss_url);

      for (const item of items) {
        const exists = db.prepare("SELECT id FROM news_items WHERE original_url=?").get(item.link);
        if (exists) continue;

        try {
          const summaries = await summarizeItem(item, source.name);
          db.prepare(`
            INSERT INTO news_items
              (source_id, title, original_url, summary_en, summary_ar, summary_fr,
               mena_relevance, country_tags, industry_tags, image_url, published_at, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')
          `).run(
            source.id,
            item.title,
            item.link,
            summaries.summary_en,
            summaries.summary_ar,
            summaries.summary_fr,
            summaries.mena_relevance,
            JSON.stringify(summaries.country_tags || []),
            JSON.stringify(summaries.industry_tags || []),
            item.imageUrl || null,
            item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString(),
          );
          ingested++;
        } catch (err) {
          console.error(`    ❌ Summarize error for "${item.title}":`, err.message);
        }
      }
    } catch (err) {
      console.error(`  ❌ RSS fetch error for ${source.name}:`, err.message);
    }
  }

  console.log(`  ✅  News ingestion done — ${ingested} new items`);
  return ingested;
}
