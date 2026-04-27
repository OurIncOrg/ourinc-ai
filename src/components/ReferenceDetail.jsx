"use client";
import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft, ArrowRight, ExternalLink, Mail, Globe, Tag, Calendar,
} from "lucide-react";
import { useApp } from "../lib/useApp.js";
import { INDEX, CATEGORIES } from "../lib/helpers.js";
import { StarDisplay } from "./StarRating.jsx";

// ── Mini skill card used inside the detail page ──────────────
function SkillChip({ skill, isTagged, onOpen }) {
  const { ratings } = useApp();
  const c = CATEGORIES[skill.category];
  const stat = ratings[skill.name];

  return (
    <button
      className={`ref-skill-chip ${isTagged ? "is-tagged" : ""}`}
      style={{ "--cat-accent": c?.accent || "#444" }}
      onClick={() => onOpen(skill)}
      title={skill.tagline}
    >
      <span className="ref-chip-pip" />
      <span className="ref-chip-name">{skill.name}</span>
      {stat?.count > 0 && (
        <StarDisplay avg={stat.avg} count={stat.count} size={10} showCount={false} />
      )}
    </button>
  );
}


export default function ReferenceDetail({ refData, onBack, onSkill }) {
  const { t, isRTL } = useApp();
  const BackIcon = isRTL ? ArrowRight : ArrowLeft;

  const taggedSkills = useMemo(
    () => INDEX.filter((s) => (refData.skill_names || []).includes(s.name)),
    [refData.skill_names]
  );

  const date = new Date(refData.created_at).toLocaleDateString(undefined, {
    year: "numeric", month: "long", day: "numeric",
  });

  // Pick a gradient from the first tagged skill's category
  const coverGradient = useMemo(() => {
    if (taggedSkills.length > 0) {
      const c = CATEGORIES[taggedSkills[0].category];
      if (c?.accent) return `linear-gradient(135deg, ${c.accent}22 0%, #0f172a 100%)`;
    }
    return "linear-gradient(135deg, #1e1b4b, #0f172a)";
  }, [taggedSkills]);

  return (
    <div className="ref-detail-page">

      {/* ── Back bar ─────────────────────────────────────── */}
      <div className="blog-container" style={{ paddingTop: 20, paddingBottom: 0 }}>
        <div className="blog-breadcrumb">
          <button className="blog-breadcrumb-link" onClick={onBack}>
            <BackIcon size={13} strokeWidth={1.5} style={{ display: "inline", verticalAlign: "middle", marginInlineEnd: 4 }} />
            {t("refs.nav")}
          </button>
          <span className="blog-breadcrumb-sep">/</span>
          <span style={{ color: "var(--ink-soft)", maxWidth: "32ch", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {refData.title}
          </span>
        </div>
      </div>

      {/* ── Cover ────────────────────────────────────────── */}
      <motion.div
        className="ref-detail-cover"
        style={{ background: coverGradient }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="ref-detail-cover-overlay" />
        <div className="ref-detail-cover-content blog-container">
          <div className="ref-detail-domain">
            <Globe size={13} strokeWidth={1.5} />
            {refData.domain}
          </div>
          <h1 className="ref-detail-title">{refData.title}</h1>
          <div className="ref-detail-cover-meta">
            {refData.owner_email && (
              <>
                <Mail size={12} strokeWidth={1.5} />
                <a href={`mailto:${refData.owner_email}`} className="ref-detail-email">
                  {refData.owner_email}
                </a>
                <span className="blog-post-cover-sep">·</span>
              </>
            )}
            <Calendar size={12} strokeWidth={1.5} />
            <span>{date}</span>
            <span className="blog-post-cover-sep">·</span>
            <Tag size={12} strokeWidth={1.5} />
            <span>{taggedSkills.length} {t("refs.skills_tagged")}</span>
          </div>
          <a
            href={refData.url}
            target="_blank"
            rel="noopener noreferrer"
            className="ref-detail-view-btn"
          >
            {t("refs.view")} <ExternalLink size={13} strokeWidth={1.5} />
          </a>
        </div>
      </motion.div>

      {/* ── Body ─────────────────────────────────────────── */}
      <motion.div
        className="blog-container ref-detail-body"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Description */}
        {refData.description && (
          <p className="ref-detail-desc">{refData.description}</p>
        )}

        {/* Tagged skills chips */}
        {taggedSkills.length > 0 && (
          <section className="ref-detail-section">
            <h2 className="ref-detail-section-title">
              <Tag size={15} strokeWidth={1.5} />
              {t("refs.skills_tagged")} ({taggedSkills.length})
            </h2>
            <div className="ref-tagged-chips">
              {taggedSkills.map((s) => (
                <SkillChip key={s.name} skill={s} isTagged onOpen={onSkill} />
              ))}
            </div>
          </section>
        )}
      </motion.div>

    </div>
  );
}
