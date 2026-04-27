"use client";
import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, ArrowUpRight, ArrowUpLeft, Star, Eye, Copy, Play, Flame } from "lucide-react";
import { CATEGORIES, TOTAL_SKILLS } from "../lib/helpers.js";
import { useTilt } from "../hooks/useTilt.js";
import { useApp } from "../lib/useApp.js";
import { StarDisplay } from "./StarRating.jsx";

const GROUP_ORDER = ["Craft", "Fields", "Lifestyle", "Meta"];

function fmtN(n) {
  if (!n) return null;
  if (n >= 1000) return (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k";
  return String(n);
}

function SkillCard({ s, idx, onOpen, isHot }) {
  const { rotateX, rotateY, onMouseMove, onMouseLeave } = useTilt(8);
  const { t, isRTL, ratings, skillStats } = useApp();
  const c = CATEGORIES[s.category];
  const stat = ratings[s.name];
  const ev = skillStats[s.name] || {};
  const views = ev.views || 0;
  const copies = ev.copies || 0;
  const runs = ev.runs || 0;
  const hasStats = views > 0 || copies > 0 || runs > 0;

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.05 }}
      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.18 } }}
      transition={{
        duration: 0.45,
        delay: Math.min((idx % 24) * 0.035, 0.52),
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ rotateX, rotateY, transformPerspective: 800 }}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >
      <button
        className="card"
        onClick={() => onOpen(s)}
        style={{ "--cat-accent": c?.accent || "#444" }}
      >
        <div className="card-row1">
          <span className="card-num">{String(idx + 1).padStart(2, "0")}</span>
          <span className="card-cat">
            <span className="cat-pip" />
            {t(`categories.${s.category}`) || c?.label || s.category}
          </span>
          {isHot && <span className="card-hot"><Flame size={10} strokeWidth={1.5} />Hot</span>}
        </div>
        <h3 className="card-name">{s.name}</h3>
        <p className="card-tag">{s.tagline}</p>

        {/* Engagement stats bar */}
        {hasStats && (
          <div className="card-stats">
            {views > 0 && <span className="card-stat card-stat-views"><Eye size={9} strokeWidth={1.5} />{fmtN(views)}</span>}
            {copies > 0 && <span className="card-stat card-stat-copies"><Copy size={9} strokeWidth={1.5} />{fmtN(copies)}</span>}
            {runs > 0 && <span className="card-stat card-stat-runs"><Play size={9} strokeWidth={1.5} />{fmtN(runs)}</span>}
          </div>
        )}

        <div className="card-foot">
          <span className="card-rating">
            {stat?.count > 0
              ? <StarDisplay avg={stat.avg} count={stat.count} size={11} />
              : <span className="card-meta">{Math.round(s.body.length / 1024)}K · {t("list.markdown")}</span>
            }
          </span>
          <span className="card-arrow">
            {t("list.open")}{" "}
            {isRTL ? <ArrowUpLeft size={14} strokeWidth={1.5} /> : <ArrowUpRight size={14} strokeWidth={1.5} />}
          </span>
        </div>
      </button>
    </motion.li>
  );
}

const SORT_DEFAULT = "default";
const SORT_RATING  = "rating";
const SORT_VIEWS   = "views";

export default function ListView({ query, setQuery, cat, setCat, counts, skills, onOpen }) {
  const { t, ratings, skillStats } = useApp();
  const [sortMode, setSortMode] = useState(SORT_DEFAULT);

  const grouped = useMemo(() =>
    GROUP_ORDER.reduce((acc, g) => {
      acc[g] = Object.entries(CATEGORIES).filter(([, c]) => c.group === g);
      return acc;
    }, {}),
  []);

  // Top-10 most-viewed skill names for the "Hot" badge
  const hotNames = useMemo(() => {
    return new Set(
      Object.entries(skillStats)
        .filter(([, s]) => (s.views || 0) > 0)
        .sort(([, a], [, b]) => (b.views||0) - (a.views||0))
        .slice(0, 10)
        .map(([name]) => name)
    );
  }, [skillStats]);

  const displayed = useMemo(() => {
    if (sortMode === SORT_RATING) {
      return [...skills].sort((a, b) => {
        const ra = ratings[a.name]?.avg || 0, rb = ratings[b.name]?.avg || 0;
        if (rb !== ra) return rb - ra;
        return (ratings[b.name]?.count || 0) - (ratings[a.name]?.count || 0);
      });
    }
    if (sortMode === SORT_VIEWS) {
      return [...skills].sort((a, b) =>
        (skillStats[b.name]?.views || 0) - (skillStats[a.name]?.views || 0)
      );
    }
    return skills;
  }, [skills, sortMode, ratings, skillStats]);

  return (
    <>
      <motion.header
        className="hdr"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="hdr-rule" />
        <div className="hdr-top">
          <div className="hdr-meta">
            <span className="hdr-edition">{t("list.edition")}</span>
            <span className="hdr-dot">·</span>
            <span>{t("list.skills_count", { n: TOTAL_SKILLS })}</span>
          </div>
          <div className="hdr-meta"><span>{t("list.archive")}</span></div>
        </div>

        <h1 className="hdr-title">
          <span className="hdr-title-1">{t("list.h1_1")}</span>
          <span className="hdr-title-2">{t("list.h1_2")}</span>
        </h1>

        <p className="hdr-tagline">
          {t("list.tagline", { n: TOTAL_SKILLS })}
        </p>

        <div className="hdr-rule" />
      </motion.header>

      <motion.section
        className="ctrl"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="ctrl-search">
          <Search size={16} className="ctrl-search-icon" strokeWidth={1.5} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("list.search")}
            className="ctrl-input"
          />
          {query && (
            <button className="ctrl-clear" onClick={() => setQuery("")} aria-label="Clear">
              <X size={14} />
            </button>
          )}
        </div>

        <div className="ctrl-sort-group">
          <button
            className={`ctrl-sort-btn ${sortMode === SORT_RATING ? "is-active" : ""}`}
            onClick={() => setSortMode(sortMode === SORT_RATING ? SORT_DEFAULT : SORT_RATING)}
            title={t("rating.sort_rating")}
          >
            <Star size={12} strokeWidth={1.5} />
            {t("rating.sort_rating")}
          </button>
          <button
            className={`ctrl-sort-btn ${sortMode === SORT_VIEWS ? "is-active" : ""}`}
            onClick={() => setSortMode(sortMode === SORT_VIEWS ? SORT_DEFAULT : SORT_VIEWS)}
            title="Sort by most viewed"
          >
            <Eye size={12} strokeWidth={1.5} />
            Most Viewed
          </button>
        </div>
      </motion.section>

      <motion.nav
        className="cats"
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        <button
          onClick={() => setCat("all")}
          className={`cat ${cat === "all" ? "is-active" : ""}`}
          style={{ "--cat-accent": "#8b1e1e" }}
        >
          <span className="cat-name">{t("list.all_entries")}</span>
          <span className="cat-n">{counts.all}</span>
        </button>
        {GROUP_ORDER.map((group) => (
          <React.Fragment key={group}>
            <div className="cat-group-hdr">{t(`groups.${group}`) || group}</div>
            {grouped[group].map(([key, c]) => {
              const n = counts[key] || 0;
              return (
                <button
                  key={key}
                  onClick={() => n > 0 && setCat(key)}
                  className={`cat ${cat === key ? "is-active" : ""} ${n === 0 ? "is-empty" : ""}`}
                  style={{ "--cat-accent": c.accent }}
                >
                  <span className="cat-name">{t(`categories.${key}`) || c.label}</span>
                  <span className="cat-n">{n}</span>
                  <span className="cat-blurb">{c.blurb}</span>
                </button>
              );
            })}
          </React.Fragment>
        ))}
      </motion.nav>

      <main className="catalog">
        {displayed.length === 0 ? (
          <motion.div
            className="empty"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <p>{t("list.empty", { q: query })}</p>
            <button className="btn-out" onClick={() => { setQuery(""); setCat("all"); }}>
              {t("list.reset")}
            </button>
          </motion.div>
        ) : (
          <AnimatePresence mode="popLayout">
            <motion.ol className="grid" key={`${cat}-${query}-${sortMode}`} layout>
              {displayed.map((s, idx) => (
                <SkillCard key={s.path} s={s} idx={idx} onOpen={onOpen} isHot={hotNames.has(s.name)} />
              ))}
            </motion.ol>
          </AnimatePresence>
        )}
      </main>

      <footer className="ftr">
        <div className="hdr-rule" />
        <div className="ftr-row">
          <span>{t("list.footer_entries", { n: TOTAL_SKILLS })}</span>
          <span className="ftr-mark">✦</span>
          <span>{t("list.footer_font")}</span>
        </div>
      </footer>
    </>
  );
}
