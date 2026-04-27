"use client";
import { useState, useEffect } from "react";
import { BookOpen, ChevronRight, CheckCircle, Circle, Lock } from "lucide-react";
import { useApp } from "../../src/lib/useApp.js";
import { useRouter } from "next/navigation.js";

const API_BASE = "http://localhost:3001";
const LEVELS = ["beginner", "intermediate", "advanced"];
const LEVEL_COLORS = { beginner: "#22c55e", intermediate: "#f59e0b", advanced: "#ef4444" };

const SEED_PATHS = [
  {
    slug: "claude-for-mena-beginners",
    title_en: "Claude for MENA Business — Beginner",
    title_ar: "كلود للأعمال في منطقة الشرق الأوسط — مستوى مبتدئ",
    title_fr: "Claude pour les entreprises MENA — Débutant",
    description_en: "Start here. Learn how to write prompts that work, apply the right modifiers for your country, and run your first practical workflow.",
    description_ar: "ابدأ من هنا. تعلّم كيفية كتابة التعليمات البرمجية التي تعمل، وتطبيق المُعدِّلات المناسبة لبلدك، وتشغيل أول سير عمل عملي.",
    description_fr: "Commencez ici. Apprenez à écrire des prompts efficaces, appliquer les bons modificateurs pour votre pays, et exécuter votre premier workflow pratique.",
    industry: "general", level: "beginner",
    article_slugs: ["how-to-build-a-marketing-machine-with-ai-skills"],
  },
  {
    slug: "zatca-compliance-with-claude",
    title_en: "ZATCA Compliance Workflows",
    title_ar: "سير عمل الامتثال لمتطلبات هيئة الزكاة والضريبة والجمارك",
    title_fr: "Workflows de conformité ZATCA",
    description_en: "For Saudi businesses. Generate ZATCA Phase 2 compliant invoices, manage e-invoicing workflows, and handle Arabic tax documents with Claude.",
    description_ar: "للشركات السعودية. أنشئ فواتير متوافقة مع المرحلة الثانية من نظام الزكاة والضريبة والجمارك، وأدِر سير عمل الفوترة الإلكترونية.",
    description_fr: "Pour les entreprises saoudiennes. Générez des factures conformes à la Phase 2 ZATCA avec Claude.",
    industry: "fintech", level: "intermediate",
    article_slugs: [],
  },
  {
    slug: "arabic-business-writing",
    title_en: "Arabic Business Writing with Claude",
    title_ar: "الكتابة التجارية بالعربية مع كلود",
    title_fr: "Rédaction professionnelle en arabe avec Claude",
    description_en: "Write professional Arabic emails, contracts, reports, and proposals. Covers MSA, Gulf dialect, and bilingual AR/EN outputs.",
    description_ar: "اكتب رسائل بريد إلكتروني احترافية بالعربية، وعقوداً، وتقارير، ومقترحات. يشمل الفصحى واللهجة الخليجية والمخرجات الثنائية اللغة.",
    description_fr: "Rédigez des emails professionnels, contrats, rapports et propositions en arabe.",
    industry: "general", level: "beginner",
    article_slugs: [],
  },
  {
    slug: "maghreb-business-claude",
    title_en: "Claude for Maghreb Businesses",
    title_ar: "كلود للأعمال في دول المغرب العربي",
    title_fr: "Claude pour les entreprises du Maghreb",
    description_en: "For Morocco, Algeria, Tunisia. Bilingual AR/FR workflows, DGI compliance, French-Arabic business documentation.",
    description_ar: "للمغرب والجزائر وتونس. سير عمل ثنائية اللغة عربي/فرنسي، امتثال لمتطلبات المديرية العامة للضرائب.",
    description_fr: "Pour le Maroc, l'Algérie, la Tunisie. Workflows bilingues AR/FR, conformité DGI, documentation d'affaires franco-arabe.",
    industry: "general", level: "intermediate",
    article_slugs: [],
  },
];

function LevelBadge({ level, t }) {
  const labels = { beginner: t("learn.beginner"), intermediate: t("learn.intermediate"), advanced: t("learn.advanced") };
  return (
    <span className="learn-level-badge" style={{ "--level-color": LEVEL_COLORS[level] || "#94a3b8" }}>
      {labels[level] || level}
    </span>
  );
}

function PathCard({ path, lang, isRTL, t, onOpen }) {
  const pct = path.progress?.pct || 0;
  const done = path.progress?.completed || 0;
  const total = path.articleCount || 0;

  return (
    <div className="learn-card" dir={isRTL ? "rtl" : "ltr"} onClick={onOpen}>
      <div className="learn-card-head">
        <LevelBadge level={path.level} t={t} />
        <span className="learn-card-industry">{path.industry}</span>
      </div>
      <h3 className="learn-card-title">{path.title}</h3>
      <p className="learn-card-desc">{path.description}</p>
      {total > 0 && (
        <div className="learn-card-progress">
          <div className="learn-progress-bar">
            <div className="learn-progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <span className="learn-progress-label">
            {done}/{total} · {t("learn.progress").replace("{n}", pct)}
          </span>
        </div>
      )}
      <div className="learn-card-footer">
        <span className="learn-card-count">
          <BookOpen size={12} strokeWidth={1.5} />
          {t("learn.articles").replace("{n}", total)}
        </span>
        <span className="learn-card-action">
          {done > 0 ? t("learn.continue") : t("learn.start")}
          <ChevronRight size={13} strokeWidth={2} />
        </span>
      </div>
    </div>
  );
}

export default function LearnClient() {
  const { t, lang, isRTL, user, token } = useApp();
  const router = useRouter();
  const [paths, setPaths]   = useState([]);
  const [level, setLevel]   = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const params = new URLSearchParams({ lang });
    if (level !== "all") params.set("level", level);

    fetch(`${API_BASE}/api/learn?${params}`, { headers })
      .then(r => r.json())
      .then(data => { setPaths(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => {
        // Fallback: show seed paths
        const mapped = SEED_PATHS.map(p => ({
          id: p.slug, slug: p.slug,
          title: p[`title_${lang}`] || p.title_en,
          description: p[`description_${lang}`] || p.description_en,
          industry: p.industry, level: p.level,
          articleCount: p.article_slugs.length, progress: null,
        }));
        setPaths(level === "all" ? mapped : mapped.filter(p => p.level === level));
        setLoading(false);
      });
  }, [lang, level, token]);

  return (
    <div className="learn-page" dir={isRTL ? "rtl" : "ltr"}>
      <div className="learn-header">
        <h1 className="learn-h1">{t("learn.title")}</h1>
        <p className="learn-sub">{t("learn.sub")}</p>
      </div>

      <div className="learn-filters">
        <button className={`learn-filter-btn ${level === "all" ? "is-active" : ""}`} onClick={() => setLevel("all")}>
          {t("learn.all_levels")}
        </button>
        {LEVELS.map(l => (
          <button
            key={l}
            className={`learn-filter-btn ${level === l ? "is-active" : ""}`}
            onClick={() => setLevel(l)}
            style={level === l ? { "--lvl-c": LEVEL_COLORS[l] } : {}}
          >
            {t(`learn.${l}`)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="news-loading"><span className="run-spinner" /></div>
      ) : paths.length === 0 ? (
        <p className="news-empty">{t("learn.no_paths")}</p>
      ) : (
        <div className="learn-grid">
          {paths.map(path => (
            <PathCard
              key={path.slug}
              path={path}
              lang={lang}
              isRTL={isRTL}
              t={t}
              onOpen={() => router.push(`/learn/${path.slug}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
