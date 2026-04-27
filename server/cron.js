import cron from "node-cron";
import db from "./db.js";
import { generateIssue } from "./services/newsletter-generator.js";
import { sendNewsletterIssue } from "./services/newsletter-sender.js";
import { fetchAndIngestNews } from "./services/news-fetcher.js";

// Skills available for newsletter rotation — sourced from the live skill index
const NEWSLETTER_SKILLS = [
  { slug: "email-composer", name: "Email Composer", description: "Drafts professional emails from bullet points or rough notes" },
  { slug: "invoice-builder", name: "Invoice Builder", description: "Generates structured invoice content from unformatted input" },
  { slug: "meeting-minutes", name: "Meeting Minutes", description: "Converts meeting notes or transcripts into structured minutes" },
  { slug: "offer-letter", name: "Offer Letter", description: "Drafts employment offer letters from role and compensation details" },
  { slug: "contract-summary", name: "Contract Summary", description: "Summarizes key clauses and obligations from a contract" },
  { slug: "report-writer", name: "Report Writer", description: "Turns raw data or notes into a structured business report" },
  { slug: "sop-generator", name: "SOP Generator", description: "Creates standard operating procedures from process descriptions" },
  { slug: "proposal-writer", name: "Proposal Writer", description: "Drafts business proposals from client requirements" },
  { slug: "translation-adapter", name: "Translation Adapter", description: "Translates and localizes content for MENA markets" },
  { slug: "data-explainer", name: "Data Explainer", description: "Explains data and numbers in plain business language" },
];

const MODIFIERS_FOR_ROTATION = [
  { slug: "region-sa", name: "Saudi Arabia", description: "ZATCA compliance, SAR currency, Saudi regulatory context" },
  { slug: "region-ae", name: "UAE", description: "FTA VAT 5%, AED currency, UAE regulatory context" },
  { slug: "lang-ar-msa", name: "Arabic MSA", description: "Modern Standard Arabic output" },
  { slug: "lang-ar-gulf", name: "Gulf Arabic", description: "Gulf dialect Arabic output" },
  { slug: null, name: null, description: null },
];

const INDUSTRIES = ["general", "fintech", "retail", "healthcare", "legal", "logistics"];

function getNextSkill() {
  const lastIssue = db.prepare("SELECT skill_slug FROM newsletter_issues ORDER BY created_at DESC LIMIT 1").get();
  const lastIdx = lastIssue ? NEWSLETTER_SKILLS.findIndex(s => s.slug === lastIssue.skill_slug) : -1;
  return NEWSLETTER_SKILLS[(lastIdx + 1) % NEWSLETTER_SKILLS.length];
}

function getNextModifier() {
  const idx = Math.floor(Math.random() * MODIFIERS_FOR_ROTATION.length);
  return MODIFIERS_FOR_ROTATION[idx];
}

async function runWeeklyNewsletter() {
  console.log("📰  Weekly newsletter job starting…");

  const skill = getNextSkill();
  const modifier = getNextModifier();

  for (const industry of INDUSTRIES) {
    const subscribers = db.prepare(
      "SELECT id, email, name FROM subscribers WHERE confirmed=1 AND unsubscribed_at IS NULL AND industry=?"
    ).all(industry);

    // Also include 'general' industry subscribers in every segment send
    const generalSubs = industry !== "general"
      ? db.prepare("SELECT id, email, name FROM subscribers WHERE confirmed=1 AND unsubscribed_at IS NULL AND industry='general'").all()
      : [];

    const recipients = industry === "general"
      ? subscribers
      : [...subscribers, ...generalSubs.filter(g => !subscribers.find(s => s.email === g.email))];

    if (recipients.length === 0 && industry !== "general") continue;
    if (recipients.length === 0) {
      console.log(`  No confirmed subscribers yet for segment: ${industry}`);
      continue;
    }

    try {
      console.log(`  Generating issue for segment: ${industry} (${recipients.length} subscribers)…`);
      const issue = await generateIssue({
        skillName: skill.name,
        skillDescription: skill.description,
        modifierName: modifier.name,
        modifierDescription: modifier.description,
        industry,
      });

      const row = db.prepare(
        `INSERT INTO newsletter_issues (skill_slug, modifier_slug, industry_segment, subject, content_json, sent_at, recipient_count)
         VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP, ?)`
      ).run(skill.slug, modifier.slug, industry, issue.subject, JSON.stringify(issue), recipients.length);

      issue.id = row.lastInsertRowid;
      const sent = await sendNewsletterIssue(issue, recipients);
      console.log(`  ✅  Sent to ${sent}/${recipients.length} subscribers (${industry})`);

    } catch (err) {
      console.error(`  ❌  Failed for segment ${industry}:`, err.message);
    }

    // Only generate one issue entry per week (use general segment's issue for all)
    if (industry === "general") break;
  }

  console.log("📰  Weekly newsletter job done.");
}

async function runDailyNewsletter() {
  const paidSubs = db.prepare(
    "SELECT id, email, name, industry FROM subscribers WHERE confirmed=1 AND tier='paid' AND unsubscribed_at IS NULL"
  ).all();

  if (paidSubs.length === 0) return;

  console.log(`📅  Daily newsletter job: ${paidSubs.length} paid subscribers`);

  // Group by industry for targeted content
  const byIndustry = {};
  for (const sub of paidSubs) {
    const ind = sub.industry || "general";
    if (!byIndustry[ind]) byIndustry[ind] = [];
    byIndustry[ind].push(sub);
  }

  const skills = NEWSLETTER_SKILLS;
  const todayIdx = new Date().getDay(); // rotate daily by day of week

  for (const [industry, recipients] of Object.entries(byIndustry)) {
    const skill = skills[todayIdx % skills.length];
    const modifier = getNextModifier();

    try {
      const issue = await generateIssue({
        skillName: skill.name,
        skillDescription: skill.description,
        modifierName: modifier.name,
        modifierDescription: modifier.description,
        industry,
      });

      issue.subject = `[Daily] ${issue.subject}`;
      await sendNewsletterIssue(issue, recipients);
      console.log(`  ✅  Daily sent to ${recipients.length} paid (${industry})`);
    } catch (err) {
      console.error(`  ❌  Daily failed for ${industry}:`, err.message);
    }
  }
}

export function startCron() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn("⚠️  ANTHROPIC_API_KEY not set — newsletter + news cron disabled");
    return;
  }

  // News: every 6 hours — 6am, 12pm, 6pm, 12am UTC
  cron.schedule("0 0,6,12,18 * * *", async () => {
    console.log("📡  News fetch job starting…");
    try { await fetchAndIngestNews(); }
    catch (e) { console.error("News fetch error:", e.message); }
  }, { timezone: "UTC" });

  // Weekly newsletter: every Tuesday at 4:00 AM UTC (= 7:00 AM Riyadh, UTC+3)
  cron.schedule("0 4 * * 2", runWeeklyNewsletter, { timezone: "UTC" });

  // Daily newsletter: every day at 4:30 AM UTC for paid subscribers
  cron.schedule("30 4 * * *", runDailyNewsletter, { timezone: "UTC" });

  console.log("⏰  Cron scheduled — news (6h), newsletter weekly Tue 07:00 Riyadh, daily 07:30 paid");
}

export { runWeeklyNewsletter, runDailyNewsletter, fetchAndIngestNews };
