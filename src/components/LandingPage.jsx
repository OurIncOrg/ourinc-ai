"use client";
import React, { useRef, useState, useMemo } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, Zap, BookOpen, Layers, Bot, Code2, GitFork, Globe, Copy, Check, Eye, TrendingUp, Mail } from "lucide-react";

const API_BASE = "http://localhost:3001";
const INDUSTRIES = [
  { value: "general",    label: "General / Mixed" },
  { value: "fintech",    label: "Fintech & Banking" },
  { value: "retail",     label: "Retail & E-commerce" },
  { value: "healthcare", label: "Healthcare" },
  { value: "legal",      label: "Legal & Compliance" },
  { value: "logistics",  label: "Logistics & Supply Chain" },
];

function NewsletterSignup() {
  const [email, setEmail]         = useState("");
  const [name, setName]           = useState("");
  const [industry, setIndustry]   = useState("general");
  const [status, setStatus]       = useState("idle"); // idle | sending | confirm_sent | already | error

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || status === "sending") return;
    setStatus("sending");
    try {
      const res = await fetch(`${API_BASE}/api/newsletter/subscribe`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: email.trim(), name: name.trim() || undefined, industry }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Server error");
      setStatus(data.status === "already_subscribed" ? "already" : "confirm_sent");
    } catch {
      setStatus("error");
    }
  };

  if (status === "confirm_sent") {
    return (
      <div className="nl-success">
        <Check size={20} strokeWidth={2} className="nl-success-icon" />
        <div>
          <p className="nl-success-title">Check your inbox</p>
          <p className="nl-success-sub">Click the confirmation link — first issue arrives Tuesday morning Riyadh time.</p>
        </div>
      </div>
    );
  }

  if (status === "already") {
    return (
      <div className="nl-success">
        <Check size={20} strokeWidth={2} className="nl-success-icon" />
        <p className="nl-success-title">You're already subscribed.</p>
      </div>
    );
  }

  return (
    <form className="nl-form" onSubmit={handleSubmit}>
      <div className="nl-form-row">
        <input
          type="text"
          className="ff-input nl-input"
          placeholder="Your name (optional)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="email"
          className="ff-input nl-input"
          placeholder="your@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <select
          className="ff-input nl-select"
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
        >
          {INDUSTRIES.map(i => <option key={i.value} value={i.value}>{i.label}</option>)}
        </select>
        <button type="submit" className="nl-btn" disabled={!email.trim() || status === "sending"}>
          {status === "sending" ? <span className="run-spinner" /> : "Subscribe free"}
        </button>
      </div>
      {status === "error" && <p className="nl-error">Something went wrong — try again</p>}
    </form>
  );
}
import { TOTAL_SKILLS, CATEGORIES, INDEX } from "../lib/helpers.js";
import { useTilt } from "../hooks/useTilt.js";
import { useScrollReveal } from "../hooks/useScrollReveal.js";
import { useApp } from "../lib/useApp.js";

const INSTALL_IDS = ["claude", "cursor", "clone", "browse"];

const INSTALL_ICONS = {
  claude: <Bot size={15} strokeWidth={1.5} />,
  cursor: <Code2 size={15} strokeWidth={1.5} />,
  clone:  <GitFork size={15} strokeWidth={1.5} />,
  browse: <Globe size={15} strokeWidth={1.5} />,
};

const INSTALL_CODE = {
  claude: [{ id: "block1", code: "npx @ourinc/mcp-skills", multi: false }],
  cursor: [{
    id: "block1",
    code: `{\n  "mcpServers": {\n    "ourinc": {\n      "command": "npx",\n      "args": ["@ourinc/mcp-skills"]\n    }\n  }\n}`,
    multi: true,
  }],
  clone: [
    { id: "block1", code: "git clone https://github.com/ourinc/ai-skills.git", multi: false },
    { id: "block2", code: "claude --add-dir ai-skills/", multi: false },
  ],
  browse: [],
};

// Sample skills for the hero preview panel
const PREVIEW_SKILLS = [
  "Write Email", "Code Review", "Financial Analysis",
  "Marketing Strategy", "Legal Contract", "Research Report",
  "Product Roadmap", "HR Policy", "Data Analysis",
  "Technical Documentation", "Sales Pitch", "Design Brief",
].map((name) => {
  const s = INDEX.find((x) => x.name === name) || INDEX.find((x) => x.name.includes(name.split(" ")[0]));
  return s || { name, category: "writing" };
});

function Arrow({ size = 16, strokeWidth = 2 }) {
  const { isRTL } = useApp();
  return isRTL ? <ArrowLeft size={size} strokeWidth={strokeWidth} /> : <ArrowRight size={size} strokeWidth={strokeWidth} />;
}

function CopyBtn({ text }) {
  const { t } = useApp();
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button className={`land-copy-btn ${copied ? "is-copied" : ""}`} onClick={copy} aria-label="Copy">
      {copied ? <Check size={12} /> : <Copy size={12} />}
      {copied ? t("install.copied") : t("install.copy")}
    </button>
  );
}

function PreviewCard({ skill, index }) {
  const { rotateX, rotateY, onMouseMove, onMouseLeave } = useTilt(6);
  const c = CATEGORIES[skill.category];
  return (
    <motion.div
      className="land-preview-card"
      style={{ rotateX, rotateY, transformPerspective: 700, "--cat-accent": c?.accent || "#14b8a6" }}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.4 + index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4, scale: 1.03 }}
    >
      <span className="land-preview-pip" />
      <span className="land-preview-name">{skill.name}</span>
      <span className="land-preview-cat">{c?.label || skill.category}</span>
    </motion.div>
  );
}

function InstallPanel({ onBrowse }) {
  const { t } = useApp();
  const [active, setActive] = useState("claude");
  const blocks = INSTALL_CODE[active];

  return (
    <div className="install-panel">
      <div className="install-tabs">
        {INSTALL_IDS.map((id) => (
          <button key={id} className={`install-tab ${active === id ? "is-active" : ""}`} onClick={() => setActive(id)}>
            <div className="install-tab-top">
              {INSTALL_ICONS[id]}
              <span className="install-tab-label">{t(`install.methods.${id}.label`)}</span>
            </div>
            <span className="install-tab-sub">{t(`install.methods.${id}.sub`)}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          className="install-body"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="install-desc">{t(`install.methods.${active}.desc`, { n: TOTAL_SKILLS })}</p>
          {active === "browse" ? (
            <div className="install-browse-cta">
              <button className="install-browse-btn" onClick={onBrowse}>
                {t("install.methods.browse.btn")} <Arrow size={14} strokeWidth={2} />
              </button>
              <p className="install-note">{t("install.methods.browse.note")}</p>
            </div>
          ) : (
            <div className="install-blocks">
              {blocks.map((b) => (
                <div key={b.id}>
                  <div className="install-block-label">{t(`install.methods.${active}.${b.id}`)}</div>
                  {b.multi ? (
                    <div className="install-code-block">
                      <pre>{b.code}</pre>
                      <div className="install-code-block-footer"><CopyBtn text={b.code} /></div>
                    </div>
                  ) : (
                    <div className="install-code-row">
                      <code>{b.code}</code>
                      <CopyBtn text={b.code} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function fmtN(n) {
  if (!n) return "0";
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1000) return (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k";
  return String(n);
}

export default function LandingPage({ onBrowse, onStats, onSkill }) {
  const { t, skillStats } = useApp();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const orb1Y  = useTransform(scrollYProgress, [0, 1], ["0%", "-40%"]);
  const orb2Y  = useTransform(scrollYProgress, [0, 1], ["0%", "-20%"]);
  const orb3Y  = useTransform(scrollYProgress, [0, 1], ["0%", "-55%"]);
  const textY  = useTransform(scrollYProgress, [0, 1], ["0%", "-10%"]);
  const rightY = useTransform(scrollYProgress, [0, 1], ["0%", "-6%"]);

  const { ref: featRef, inView: featInView } = useScrollReveal(0.1);
  const { ref: instRef, inView: instInView } = useScrollReveal(0.1);

  const featureItems = [0, 1, 2].map((i) => ({
    icon: [<Layers size={22} strokeWidth={1.5} />, <Zap size={22} strokeWidth={1.5} />, <BookOpen size={22} strokeWidth={1.5} />][i],
    title: t(`features.items.${i}.title`),
    body:  t(`features.items.${i}.body`),
  }));

  const STATS = [
    { value: TOTAL_SKILLS, key: "stat_skills" },
    { value: "17",         key: "stat_cats" },
    { value: "4",          key: "stat_groups" },
    { value: "MIT",        key: "stat_license" },
  ];

  const { totals, trendingSkills, hasActivity } = useMemo(() => {
    const t = Object.values(skillStats).reduce(
      (a, s) => ({ views: a.views + (s.views||0), copies: a.copies + (s.copies||0), runs: a.runs + (s.runs||0), downloads: a.downloads + (s.downloads||0) }),
      { views: 0, copies: 0, runs: 0, downloads: 0 }
    );
    const trending = Object.entries(skillStats)
      .filter(([, s]) => (s.views || 0) > 0)
      .sort(([, a], [, b]) => (b.views||0) - (a.views||0))
      .slice(0, 6)
      .map(([name]) => INDEX.find((x) => x.name === name))
      .filter(Boolean);
    return { totals: t, trendingSkills: trending, hasActivity: t.views + t.runs + t.copies > 0 };
  }, [skillStats]);

  return (
    <div className="land">

      {/* ── HERO (full-width split layout) ──────────────────────────── */}
      <section className="land-hero-fw" ref={heroRef}>
        {/* Full-bleed orbs */}
        <div className="land-orbs">
          <motion.div className="land-orb land-orb-1" style={{ y: orb1Y }} />
          <motion.div className="land-orb land-orb-2" style={{ y: orb2Y }} />
          <motion.div className="land-orb land-orb-3" style={{ y: orb3Y }} />
        </div>

        <div className="land-hero-inner">
          {/* Left: text */}
          <motion.div
            className="land-hero-left"
            style={{ y: textY }}
            initial="hidden"
            animate="visible"
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } } }}
          >
            <motion.div
              className="land-pills"
              variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } } }}
            >
              <span className="land-pill">{t("hero.pill_skills", { n: TOTAL_SKILLS })}</span>
              <span className="land-pill-sep">·</span>
              <span className="land-pill">{t("hero.pill_cats")}</span>
              <span className="land-pill-sep">·</span>
              <span className="land-pill land-pill-teal">{t("hero.pill_license")}</span>
            </motion.div>

            <motion.h1
              className="land-h1-fw"
              variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } } }}
            >
              {t("hero.h1")}
              <span className="land-h1-sub-fw">{t("hero.h1sub")}</span>
            </motion.h1>

            <motion.p
              className="land-tagline-fw"
              variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } } }}
            >
              {t("hero.tagline", { n: TOTAL_SKILLS })}
            </motion.p>

            <motion.div
              className="land-ctas"
              variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } } }}
            >
              <motion.button
                className="btn-primary land-cta-main"
                onClick={onBrowse}
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 18 }}
              >
                {t("hero.cta", { n: TOTAL_SKILLS })} <Arrow size={16} strokeWidth={2} />
              </motion.button>
              <motion.a
                href="https://github.com/ourinc/ai-skills"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost land-cta-ghost"
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 18 }}
              >
                {t("hero.cta_github")}
              </motion.a>
            </motion.div>
          </motion.div>

          {/* Right: floating skill preview cards */}
          <motion.div className="land-hero-right" style={{ y: rightY }}>
            <div className="land-preview-grid-fw">
              {PREVIEW_SKILLS.slice(0, 9).map((s, i) => (
                <PreviewCard key={s.name} skill={s} index={i} />
              ))}
            </div>
          </motion.div>
        </div>

        {/* Full-width stats bar at the bottom of hero */}
        <motion.div
          className="land-stats-bar"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          {STATS.map((s, i) => (
            <React.Fragment key={s.key}>
              <div className="land-stat-fw">
                <span className="land-stat-val">{s.value}</span>
                <span className="land-stat-label">{t(`hero.${s.key}`)}</span>
              </div>
              {i < STATS.length - 1 && <div className="land-stat-divider" />}
            </React.Fragment>
          ))}
        </motion.div>
      </section>

      {/* ── CATEGORIES TICKER (full-width scroll strip) ─────────────── */}
      <div className="land-ticker-wrap">
        <div className="land-ticker">
          {[...Object.entries(CATEGORIES), ...Object.entries(CATEGORIES)].map(([key, c], i) => (
            <motion.button
              key={`${key}-${i}`}
              className="land-ticker-chip"
              style={{ "--cat-accent": c.accent }}
              onClick={onBrowse}
              whileHover={{ scale: 1.06, y: -2 }}
              whileTap={{ scale: 0.96 }}
            >
              <span className="cat-pip" />
              {t(`categories.${key}`) || c.label}
            </motion.button>
          ))}
        </div>
      </div>

      {/* ── COMMUNITY ACTIVITY + TRENDING ───────────────────────────── */}
      {hasActivity && (
        <section className="land-activity-section">
          <div className="land-activity-inner">
            {/* Activity summary */}
            <div className="land-activity-header">
              <p className="land-section-eyebrow">
                <TrendingUp size={11} strokeWidth={1.5} style={{ display:"inline", verticalAlign:"middle", marginInlineEnd:5 }} />
                {t("stats.activity")}
              </p>
              <div className="land-activity-totals">
                {[
                  { icon: Eye,      val: totals.views,     label: t("stats.total_views") },
                  { icon: Copy,     val: totals.copies,    label: t("stats.total_copies") },
                  { icon: ArrowRight, val: totals.runs,    label: t("stats.total_runs") },
                ].map(({ icon: Icon, val, label }) => val > 0 && (
                  <span key={label} className="land-activity-stat">
                    <Icon size={12} strokeWidth={1.5} />
                    <strong>{fmtN(val)}</strong>
                    <span>{label}</span>
                  </span>
                ))}
                {onStats && (
                  <button className="land-activity-link" onClick={onStats}>
                    {t("nav.stats")} →
                  </button>
                )}
              </div>
            </div>

            {/* Trending skills grid */}
            {trendingSkills.length >= 3 && (
              <div className="land-trending-grid">
                {trendingSkills.map((s, i) => {
                  const c = CATEGORIES[s.category];
                  const views = skillStats[s.name]?.views || 0;
                  return (
                    <motion.button
                      key={s.name}
                      className="land-trending-card"
                      style={{ "--cat-accent": c?.accent || "#444" }}
                      onClick={() => onSkill?.(s)}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.45, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                      whileHover={{ y: -3, scale: 1.02 }}
                    >
                      <div className="land-trending-top">
                        <span className="land-trending-pip" />
                        <span className="land-trending-rank">#{i + 1}</span>
                      </div>
                      <span className="land-trending-name">{s.name}</span>
                      <div className="land-trending-foot">
                        <span className="land-trending-cat">{c?.label || s.category}</span>
                        <span className="land-trending-views">
                          <Eye size={9} strokeWidth={1.5} />{fmtN(views)}
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── FEATURES (full-width alt background) ────────────────────── */}
      <section className="land-features-section" ref={featRef}>
        <div className="land-section-inner">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={featInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="land-section-eyebrow">{t("features.eyebrow")}</p>
            <h2 className="land-section-h2">{t("features.h2")}</h2>
          </motion.div>
          <div className="land-features-fw">
            {featureItems.map((f, i) => (
              <motion.div
                key={i}
                className="land-feature-fw"
                initial={{ opacity: 0, y: 40 }}
                animate={featInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.7, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="land-feature-icon">{f.icon}</div>
                <div>
                  <h3 className="land-feature-title">{f.title}</h3>
                  <p className="land-feature-body">{f.body}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── INSTALL (two-column full-width) ─────────────────────────── */}
      <section className="land-install-section" ref={instRef}>
        <div className="land-install-inner">
          <motion.div
            className="land-install-left"
            initial={{ opacity: 0, x: -30 }}
            animate={instInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="land-section-eyebrow">{t("install.eyebrow")}</p>
            <h2 className="land-section-h2">{t("install.h2")}</h2>
            <p className="land-section-sub">{t("install.sub")}</p>
            <div className="land-install-badges">
              {["Claude Desktop", "Claude Code", "Cursor", "Windsurf"].map((n) => (
                <span key={n} className="land-install-badge">{n}</span>
              ))}
            </div>
          </motion.div>
          <motion.div
            className="land-install-right"
            initial={{ opacity: 0, x: 30 }}
            animate={instInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <InstallPanel onBrowse={onBrowse} />
          </motion.div>
        </div>
      </section>

      {/* ── NEWSLETTER SIGNUP ───────────────────────────────────────── */}
      <section className="land-newsletter">
        <motion.div
          className="land-newsletter-inner"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="nl-icon"><Mail size={22} strokeWidth={1.5} /></div>
          <div className="nl-text">
            <h2 className="nl-h2">One practical Claude workflow, every Tuesday</h2>
            <p className="nl-sub">Built for MENA businesses — bilingual, regulation-aware, ready to use Monday morning. Free forever. Paid daily tier available.</p>
          </div>
          <NewsletterSignup />
        </motion.div>
      </section>

      {/* ── CTA BANNER (full-width) ──────────────────────────────────── */}
      <section className="land-banner-fw">
        <motion.div
          className="land-banner-content"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="land-banner-eyebrow">Open Source · Free Forever</p>
          <h2 className="land-banner-h2">{t("banner.h2")}</h2>
          <p className="land-banner-sub">{t("banner.sub", { n: TOTAL_SKILLS })}</p>
          <motion.button
            className="btn-primary land-banner-btn"
            onClick={onBrowse}
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 380, damping: 18 }}
          >
            {t("banner.btn")} <Arrow size={15} strokeWidth={2} />
          </motion.button>
        </motion.div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────────────── */}
      <footer className="land-footer">
        <div className="land-footer-inner">
          <div className="land-footer-brand">
            <span className="navbar-logo-icon">✦</span>
            <span className="land-footer-name">OurInc Skills</span>
          </div>
          <div className="land-footer-links">
            <button onClick={onBrowse} className="land-footer-link">{t("footer.skills")}</button>
            <a href="https://github.com/ourinc/ai-skills" target="_blank" rel="noopener noreferrer" className="land-footer-link">{t("footer.github")}</a>
          </div>
          <p className="land-footer-copy">{t("footer.copy", { year: new Date().getFullYear() })}</p>
        </div>
      </footer>

    </div>
  );
}
