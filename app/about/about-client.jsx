"use client";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  BookOpen, Zap, Code2, Globe, GitFork, Bot, Users,
  Layers, FileText, ArrowRight, ArrowLeft, Star, Shield,
  Search, Copy, Play, Download, CheckCircle,
} from "lucide-react";
import { TOTAL_SKILLS } from "../../src/lib/helpers.js";
import { useApp } from "../../src/lib/useApp.js";

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] },
});

function Arrow({ size = 16 }) {
  const { isRTL } = useApp();
  return isRTL
    ? <ArrowLeft size={size} strokeWidth={1.8} />
    : <ArrowRight size={size} strokeWidth={1.8} />;
}

const PROFESSIONS = [
  { icon: Code2,    label: "Engineers",     desc: "Code review, architecture docs, API specs" },
  { icon: Globe,    label: "Marketers",     desc: "Campaigns, SEO copy, competitor analysis" },
  { icon: FileText, label: "Legal",         desc: "Contract review, compliance checks, briefs" },
  { icon: Layers,   label: "Product",       desc: "PRDs, roadmaps, user story writing" },
  { icon: Users,    label: "HR & People",   desc: "Job descriptions, performance reviews, policy" },
  { icon: BookOpen, label: "Finance",       desc: "Models, due diligence, investor memos" },
  { icon: Search,   label: "Researchers",   desc: "Literature review, data synthesis, reports" },
  { icon: Star,     label: "Designers",     desc: "Briefs, UX copy, design system docs" },
];

const HOW_STEPS = [
  {
    icon: Search,
    title: "Find the skill",
    body: "Browse 622 skills by profession, or search by name. Each skill solves a specific real-work task.",
  },
  {
    icon: Copy,
    title: "Fill the form",
    body: "Every skill has structured inputs. Fill in your context — company, goal, constraints — and the prompt is generated for you.",
  },
  {
    icon: Play,
    title: "Run it",
    body: "Copy the generated prompt into Claude, ChatGPT, or any AI tool. Or use the built-in Try It tab to run it directly.",
  },
  {
    icon: Download,
    title: "Save for later",
    body: "Download the full SKILL.md file to add to your own Claude Code workspace or MCP server.",
  },
];

const SKILL_ANATOMY = [
  { field: "name",        desc: "Unique skill identifier" },
  { field: "description", desc: "What the skill does and when to use it" },
  { field: "trigger",     desc: "The phrase that activates the skill" },
  { field: "inputs",      desc: "Structured fields the user fills in" },
  { field: "outputs",     desc: "What the skill produces" },
  { field: "system",      desc: "The full Claude system prompt" },
  { field: "examples",    desc: "Worked examples with real outputs" },
];

const USE_METHODS = [
  {
    icon: Globe,
    title: "Browse online",
    sub: "No install needed",
    body: "Search, filter, preview, and copy prompts directly from this site. Works instantly in any browser.",
    cta: "Open archive",
    href: "/skills",
  },
  {
    icon: Bot,
    title: "MCP server",
    sub: "Claude Desktop · Cursor · Windsurf",
    body: "Install the MCP server and all skills become slash commands inside your AI editor.",
    cta: null,
    code: "npx @ourinc/mcp-skills",
  },
  {
    icon: GitFork,
    title: "Clone the repo",
    sub: "Full local access",
    body: "Clone the repository and use --add-dir in Claude Code to load every skill as a slash command.",
    cta: null,
    code: "git clone https://github.com/ourinc/ai-skills.git",
  },
];

export default function AboutClient() {
  const { isRTL } = useApp();
  const router = useRouter();

  return (
    <div className="about-page">

      {/* ── HERO ──────────────────────────────────────────────── */}
      <section className="about-hero">
        <div className="about-hero-inner">
          <motion.div {...fade(0.1)}>
            <p className="land-section-eyebrow">Open Source · Free Forever · MIT License</p>
            <h1 className="about-h1">
              What is<br />
              <span className="about-h1-accent">OurInc AI Skills?</span>
            </h1>
            <p className="about-lead">
              A free, open-source catalog of <strong>{TOTAL_SKILLS} proven AI skill files</strong> — each one a structured Claude instruction
              designed for a specific professional task. Browse by profession, fill in your context, and get a ready-to-paste
              prompt in seconds.
            </p>
            <div className="about-hero-actions">
              <motion.button
                className="btn-primary"
                onClick={() => router.push("/skills")}
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 18 }}
              >
                Browse Skills <Arrow size={15} />
              </motion.button>
              <a
                href="https://github.com/ourinc/ai-skills"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
              >
                View on GitHub
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── STATS BAR ─────────────────────────────────────────── */}
      <motion.div className="about-stats-bar" {...fade(0.2)}>
        {[
          { val: TOTAL_SKILLS, label: "Skills" },
          { val: "17",         label: "Categories" },
          { val: "4",          label: "Professional groups" },
          { val: "MIT",        label: "License" },
          { val: "Free",       label: "Forever" },
        ].map((s, i, arr) => (
          <div key={s.label} className="about-stats-item">
            <span className="about-stats-val">{s.val}</span>
            <span className="about-stats-label">{s.label}</span>
            {i < arr.length - 1 && <div className="about-stats-div" />}
          </div>
        ))}
      </motion.div>

      {/* ── WHAT IS A SKILL ───────────────────────────────────── */}
      <section className="about-section">
        <div className="about-section-inner">
          <motion.div {...fade(0)}>
            <p className="land-section-eyebrow">The Format</p>
            <h2 className="about-h2">What is a skill file?</h2>
            <p className="about-body">
              A skill file is a markdown document (<code>SKILL.md</code>) that encodes one task as a complete Claude instruction.
              Unlike a generic prompt, a skill is structured — it has defined inputs, expected outputs, and worked examples.
              You fill in the structured form, and the system assembles a precise, context-rich prompt automatically.
            </p>
          </motion.div>

          <motion.div className="about-anatomy" {...fade(0.1)}>
            <div className="about-anatomy-header">
              <FileText size={14} strokeWidth={1.5} />
              <span>SKILL.md anatomy</span>
            </div>
            {SKILL_ANATOMY.map((row, i) => (
              <motion.div
                key={row.field}
                className="about-anatomy-row"
                initial={{ opacity: 0, x: isRTL ? 12 : -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
              >
                <code className="about-anatomy-field">{row.field}</code>
                <span className="about-anatomy-desc">{row.desc}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── WHO IT'S FOR ──────────────────────────────────────── */}
      <section className="about-section about-section-alt">
        <div className="about-section-inner">
          <motion.div {...fade(0)}>
            <p className="land-section-eyebrow">Audience</p>
            <h2 className="about-h2">Built for every profession</h2>
            <p className="about-body">
              Not generic "write me an email" prompts. Every skill is domain-specific — written for the
              real task a professional in that field faces every day.
            </p>
          </motion.div>
          <div className="about-professions">
            {PROFESSIONS.map((p, i) => (
              <motion.div
                key={p.label}
                className="about-profession-card"
                {...fade(i * 0.06)}
                whileHover={{ y: -4, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 320, damping: 20 }}
              >
                <p.icon size={20} strokeWidth={1.5} className="about-profession-icon" />
                <strong className="about-profession-label">{p.label}</strong>
                <span className="about-profession-desc">{p.desc}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ──────────────────────────────────────── */}
      <section className="about-section">
        <div className="about-section-inner">
          <motion.div {...fade(0)}>
            <p className="land-section-eyebrow">Workflow</p>
            <h2 className="about-h2">How to use a skill</h2>
          </motion.div>
          <div className="about-steps">
            {HOW_STEPS.map((s, i) => (
              <motion.div key={s.title} className="about-step" {...fade(i * 0.08)}>
                <div className="about-step-num">{String(i + 1).padStart(2, "0")}</div>
                <div className="about-step-icon"><s.icon size={18} strokeWidth={1.5} /></div>
                <h3 className="about-step-title">{s.title}</h3>
                <p className="about-step-body">{s.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW TO ACCESS ─────────────────────────────────────── */}
      <section className="about-section about-section-alt">
        <div className="about-section-inner">
          <motion.div {...fade(0)}>
            <p className="land-section-eyebrow">Installation</p>
            <h2 className="about-h2">Three ways to access</h2>
          </motion.div>
          <div className="about-access-grid">
            {USE_METHODS.map((m, i) => (
              <motion.div key={m.title} className="about-access-card" {...fade(i * 0.08)}>
                <div className="about-access-icon-wrap">
                  <m.icon size={20} strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="about-access-title">{m.title}</h3>
                  <p className="about-access-sub">{m.sub}</p>
                  <p className="about-access-body">{m.body}</p>
                  {m.cta ? (
                    <button
                      className="btn-ghost about-access-btn"
                      onClick={() => router.push(m.href)}
                    >
                      {m.cta} <Arrow size={13} />
                    </button>
                  ) : (
                    <div className="about-access-code">
                      <code>{m.code}</code>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── THE STORY ─────────────────────────────────────────── */}
      <section className="about-section">
        <div className="about-section-inner about-story-inner">
          <motion.div className="about-story" {...fade(0.1)}>
            <p className="land-section-eyebrow">The Story</p>
            <h2 className="about-h2">Why we built this</h2>
            <div className="about-story-body">
              <p>
                When AI assistants exploded in capability, a gap appeared: the models were powerful, but
                knowing <em>exactly</em> how to structure a prompt for a specific professional task was still
                tribal knowledge. Engineers had their snippets. Marketers had theirs. Legal teams had none.
              </p>
              <p>
                OurInc AI Skills started as an internal library — a collection of tested, production-grade
                Claude instructions for the tasks our own team ran every week. We structured each one as a
                SKILL.md file with inputs, outputs, and real examples so any team member could get a
                consistent result without prompt engineering expertise.
              </p>
              <p>
                We open-sourced it because the problem is universal. Every profession needs this. The
                archive is free, MIT-licensed, and will keep growing. If you have a skill that works, we want it here.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── OPEN SOURCE ───────────────────────────────────────── */}
      <section className="about-section about-section-alt">
        <div className="about-section-inner">
          <div className="about-oss-grid">
            <motion.div {...fade(0)}>
              <p className="land-section-eyebrow">Open Source</p>
              <h2 className="about-h2">MIT licensed · Free forever</h2>
              <p className="about-body">
                Every skill file, the web app, and the MCP server are open source under the MIT license.
                Fork it, extend it, embed it in your own tools — no attribution required, no subscription.
              </p>
              <ul className="about-oss-list">
                {[
                  "622 skill files in plain Markdown",
                  "Web app (Next.js + React)",
                  "MCP server for AI editors",
                  "Contributions welcome via pull request",
                ].map((item) => (
                  <li key={item}>
                    <CheckCircle size={14} strokeWidth={1.5} className="about-oss-check" />
                    {item}
                  </li>
                ))}
              </ul>
              <a
                href="https://github.com/ourinc/ai-skills"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost about-github-btn"
              >
                <GitFork size={14} strokeWidth={1.5} />
                Contribute on GitHub
              </a>
            </motion.div>
            <motion.div className="about-oss-card" {...fade(0.15)}>
              <div className="about-oss-card-header">
                <Shield size={16} strokeWidth={1.5} />
                <span>MIT License</span>
              </div>
              <p className="about-oss-card-body">
                Permission is hereby granted, free of charge, to any person obtaining a copy of this
                software and associated documentation files, to deal in the Software without restriction,
                including without limitation the rights to use, copy, modify, merge, publish, distribute,
                sublicense, and/or sell copies of the Software.
              </p>
              <p className="about-oss-card-copy">
                © {new Date().getFullYear()} OurInc · All skill files CC0 / MIT
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────── */}
      <section className="land-banner-fw">
        <motion.div
          className="land-banner-content"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="land-banner-eyebrow">Open Source · Free Forever</p>
          <h2 className="land-banner-h2">Ready to work smarter?</h2>
          <p className="land-banner-sub">{TOTAL_SKILLS} skills, 17 categories, zero cost.</p>
          <motion.button
            className="btn-primary land-banner-btn"
            onClick={() => router.push("/skills")}
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 380, damping: 18 }}
          >
            Browse All Skills <Arrow size={15} />
          </motion.button>
        </motion.div>
      </section>

    </div>
  );
}
