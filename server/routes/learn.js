import { Router } from "express";
import jwt from "jsonwebtoken";
import db from "../db.js";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

const DEFAULT_PATHS = [
  {
    slug: "claude-for-mena-beginners",
    title_en: "Claude for MENA Business — Beginner",
    title_ar: "كلود للأعمال في منطقة الشرق الأوسط — مستوى مبتدئ",
    title_fr: "Claude pour les entreprises MENA — Débutant",
    description_en: "Start here. Learn how to write prompts that work, apply the right modifiers for your country, and run your first practical workflow.",
    description_ar: "ابدأ من هنا. تعلّم كيفية كتابة التعليمات التي تعمل، وتطبيق المُعدِّلات المناسبة لبلدك، وتشغيل أول سير عمل عملي.",
    description_fr: "Commencez ici. Apprenez à écrire des prompts efficaces, appliquer les bons modificateurs pour votre pays.",
    industry: "general", level: "beginner",
    article_slugs: JSON.stringify(["how-to-build-a-marketing-machine-with-ai-skills"]),
  },
  {
    slug: "zatca-compliance-with-claude",
    title_en: "ZATCA Compliance Workflows",
    title_ar: "سير عمل الامتثال لمتطلبات الزكاة والضريبة والجمارك",
    title_fr: "Workflows de conformité ZATCA",
    description_en: "For Saudi businesses. Generate ZATCA Phase 2 compliant invoices and manage Arabic tax documents with Claude.",
    description_ar: "للشركات السعودية. أنشئ فواتير متوافقة مع المرحلة الثانية من نظام الزكاة والضريبة والجمارك.",
    description_fr: "Pour les entreprises saoudiennes. Générez des factures conformes Phase 2 ZATCA avec Claude.",
    industry: "fintech", level: "intermediate", article_slugs: JSON.stringify([]),
  },
  {
    slug: "arabic-business-writing",
    title_en: "Arabic Business Writing with Claude",
    title_ar: "الكتابة التجارية بالعربية مع كلود",
    title_fr: "Rédaction professionnelle en arabe avec Claude",
    description_en: "Write professional Arabic emails, contracts, reports, and proposals. Covers MSA, Gulf dialect, and bilingual AR/EN outputs.",
    description_ar: "اكتب رسائل إلكترونية احترافية بالعربية، وعقوداً، وتقارير، ومقترحات.",
    description_fr: "Rédigez des emails, contrats, rapports et propositions professionnels en arabe.",
    industry: "general", level: "beginner", article_slugs: JSON.stringify([]),
  },
  {
    slug: "maghreb-business-claude",
    title_en: "Claude for Maghreb Businesses",
    title_ar: "كلود للأعمال في دول المغرب العربي",
    title_fr: "Claude pour les entreprises du Maghreb",
    description_en: "For Morocco, Algeria, Tunisia. Bilingual AR/FR workflows, DGI compliance, French-Arabic documentation.",
    description_ar: "للمغرب والجزائر وتونس. سير عمل ثنائية اللغة عربي/فرنسي، امتثال للمديرية العامة للضرائب.",
    description_fr: "Pour le Maroc, l'Algérie, la Tunisie. Workflows bilingues AR/FR, conformité DGI.",
    industry: "general", level: "intermediate", article_slugs: JSON.stringify([]),
  },
  {
    slug: "hr-mena-nationalization",
    title_en: "HR & Nationalization Compliance",
    title_ar: "الموارد البشرية والتوطين",
    title_fr: "RH & Conformité Nationalisation",
    description_en: "Saudi Saudization, UAE Emiratization, Oman Omanization. Generate compliant offer letters, labor contracts, and HR reports.",
    description_ar: "السعودة والتوطين وعُمنة. أنشئ عروض عمل وعقوداً وتقارير موارد بشرية متوافقة مع اللوائح.",
    description_fr: "Saoudisation, Emiratisation, Omanisation. Générez des offres d'emploi et contrats conformes.",
    industry: "hr", level: "intermediate", article_slugs: JSON.stringify([]),
  },
];

function seedDefaultPaths() {
  for (const p of DEFAULT_PATHS) {
    const exists = db.prepare("SELECT id FROM learning_paths WHERE slug=?").get(p.slug);
    if (!exists) {
      db.prepare(`
        INSERT INTO learning_paths (slug, title_en, title_ar, title_fr, description_en, description_ar, description_fr, industry, level, article_slugs)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(p.slug, p.title_en, p.title_ar, p.title_fr, p.description_en, p.description_ar, p.description_fr, p.industry, p.level, p.article_slugs);
    }
  }
}
seedDefaultPaths();

function optionalAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (auth?.startsWith("Bearer ")) {
    try { req.user = jwt.verify(auth.slice(7), JWT_SECRET); } catch {}
  }
  next();
}

// GET /api/learn — list all active learning paths
router.get("/", optionalAuth, (req, res) => {
  const { lang = "en", industry, level } = req.query;
  let where = "active = 1";
  const params = [];
  if (industry) { where += " AND industry = ?"; params.push(industry); }
  if (level)    { where += " AND level = ?";    params.push(level); }

  const paths = db.prepare(`SELECT * FROM learning_paths WHERE ${where} ORDER BY created_at ASC`).all(...params);

  const result = paths.map(p => {
    const slugs = JSON.parse(p.article_slugs || "[]");
    let progress = null;
    if (req.user) {
      const prog = db.prepare("SELECT completed_slugs FROM learning_progress WHERE user_id=? AND path_id=?").get(req.user.id, p.id);
      if (prog) {
        const done = JSON.parse(prog.completed_slugs || "[]");
        progress = { completed: done.length, total: slugs.length, pct: slugs.length ? Math.round((done.length / slugs.length) * 100) : 0 };
      }
    }
    return {
      id: p.id,
      slug: p.slug,
      title: p[`title_${lang}`] || p.title_en,
      description: p[`description_${lang}`] || p.description_en,
      industry: p.industry,
      level: p.level,
      articleCount: slugs.length,
      progress,
    };
  });

  res.json(result);
});

// GET /api/learn/:slug — single path with articles
router.get("/:slug", optionalAuth, (req, res) => {
  const { lang = "en" } = req.query;
  const path = db.prepare("SELECT * FROM learning_paths WHERE slug=? AND active=1").get(req.params.slug);
  if (!path) return res.status(404).json({ error: "Not found" });

  const slugs = JSON.parse(path.article_slugs || "[]");
  let completedSlugs = [];
  if (req.user) {
    const prog = db.prepare("SELECT completed_slugs FROM learning_progress WHERE user_id=? AND path_id=?").get(req.user.id, path.id);
    if (prog) completedSlugs = JSON.parse(prog.completed_slugs || "[]");
  }

  res.json({
    id: path.id,
    slug: path.slug,
    title: path[`title_${lang}`] || path.title_en,
    description: path[`description_${lang}`] || path.description_en,
    industry: path.industry,
    level: path.level,
    articles: slugs.map(s => ({ slug: s, completed: completedSlugs.includes(s) })),
    progress: { completed: completedSlugs.length, total: slugs.length },
  });
});

// POST /api/learn/:slug/progress — mark an article complete
router.post("/:slug/progress", optionalAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: "Auth required" });
  const { articleSlug } = req.body;
  if (!articleSlug) return res.status(400).json({ error: "articleSlug required" });

  const path = db.prepare("SELECT id, article_slugs FROM learning_paths WHERE slug=?").get(req.params.slug);
  if (!path) return res.status(404).json({ error: "Path not found" });

  const slugs = JSON.parse(path.article_slugs || "[]");
  if (!slugs.includes(articleSlug)) return res.status(400).json({ error: "Article not in path" });

  const existing = db.prepare("SELECT id, completed_slugs FROM learning_progress WHERE user_id=? AND path_id=?").get(req.user.id, path.id);
  if (existing) {
    const done = JSON.parse(existing.completed_slugs || "[]");
    if (!done.includes(articleSlug)) done.push(articleSlug);
    db.prepare("UPDATE learning_progress SET completed_slugs=?, updated_at=CURRENT_TIMESTAMP WHERE id=?").run(JSON.stringify(done), existing.id);
  } else {
    db.prepare("INSERT INTO learning_progress (user_id, path_id, completed_slugs) VALUES (?, ?, ?)").run(req.user.id, path.id, JSON.stringify([articleSlug]));
  }

  res.json({ ok: true });
});

// POST /api/learn — create a learning path (admin)
router.post("/", (req, res) => {
  const { slug, title_en, title_ar, title_fr, description_en, description_ar, description_fr, industry = "general", level = "beginner", article_slugs = [] } = req.body;
  if (!slug || !title_en) return res.status(400).json({ error: "slug and title_en required" });
  try {
    const info = db.prepare(`
      INSERT INTO learning_paths (slug, title_en, title_ar, title_fr, description_en, description_ar, description_fr, industry, level, article_slugs)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(slug, title_en, title_ar || null, title_fr || null, description_en || null, description_ar || null, description_fr || null, industry, level, JSON.stringify(article_slugs));
    res.json({ id: info.lastInsertRowid });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
