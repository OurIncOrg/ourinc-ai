"use client";
import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Eye, Copy, Play, Download, TrendingUp, BarChart2, ArrowRight, ArrowLeft } from "lucide-react";
import { useApp } from "../lib/useApp.js";
import { CATEGORIES, INDEX } from "../lib/helpers.js";

const METRICS = [
  { id: "views",     icon: Eye,      color: "#14b8a6" },
  { id: "copies",    icon: Copy,     color: "#8b5cf6" },
  { id: "runs",      icon: Play,     color: "#f59e0b" },
  { id: "downloads", icon: Download, color: "#3b82f6" },
];

function fmtN(n) {
  if (!n) return "0";
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1000) return (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k";
  return String(n);
}

export default function StatsPage({ onSkill }) {
  const { skillStats, t, isRTL } = useApp();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;
  const [activeMetric, setActiveMetric] = useState("views");

  const totals = useMemo(() =>
    Object.values(skillStats).reduce(
      (acc, s) => ({
        views:     acc.views     + (s.views     || 0),
        copies:    acc.copies    + (s.copies    || 0),
        runs:      acc.runs      + (s.runs      || 0),
        downloads: acc.downloads + (s.downloads || 0),
      }),
      { views: 0, copies: 0, runs: 0, downloads: 0 }
    ),
  [skillStats]);

  const totalEvents = totals.views + totals.copies + totals.runs + totals.downloads;

  const leaderboard = useMemo(() => {
    return Object.entries(skillStats)
      .filter(([, s]) => (s[activeMetric] || 0) > 0)
      .sort(([, a], [, b]) => (b[activeMetric] || 0) - (a[activeMetric] || 0))
      .slice(0, 15)
      .map(([name, s]) => {
        const skill = INDEX.find((x) => x.name === name);
        return { name, ...s, category: skill?.category || "meta", tagline: skill?.tagline || "" };
      });
  }, [skillStats, activeMetric]);

  const maxVal = leaderboard[0]?.[activeMetric] || 1;

  return (
    <div className="stats-page">

      {/* ── Header ────────────────────────────────── */}
      <motion.div
        className="stats-header"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="stats-header-inner">
          <p className="stats-eyebrow">
            <BarChart2 size={11} strokeWidth={1.5} />
            {t("stats.eyebrow")}
          </p>
          <h1 className="stats-h1">{t("stats.h1")}</h1>
          <p className="stats-sub">{t("stats.sub")}</p>
        </div>
      </motion.div>

      {/* ── Summary tiles ─────────────────────────── */}
      <div className="stats-summary-wrap">
        <div className="stats-summary">
          {METRICS.map((m, i) => (
            <motion.button
              key={m.id}
              className={`stats-tile ${activeMetric === m.id ? "is-active" : ""}`}
              style={{ "--metric-color": m.color }}
              onClick={() => setActiveMetric(m.id)}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -3 }}
            >
              <div className="stats-tile-icon-wrap">
                <m.icon size={17} strokeWidth={1.5} />
              </div>
              <span className="stats-tile-val">{fmtN(totals[m.id])}</span>
              <span className="stats-tile-label">{t(`stats.total_${m.id}`)}</span>
              {totalEvents > 0 && totals[m.id] > 0 && (
                <span className="stats-tile-pct">
                  {Math.round((totals[m.id] / totalEvents) * 100)}%
                </span>
              )}
              {activeMetric === m.id && <span className="stats-tile-active-bar" />}
            </motion.button>
          ))}
        </div>
      </div>

      {/* ── Leaderboard ───────────────────────────── */}
      <div className="stats-lb-wrap">
        <div className="stats-lb-inner">

          {/* Tab bar */}
          <div className="stats-lb-tabs">
            {METRICS.map((m) => (
              <button
                key={m.id}
                className={`stats-lb-tab ${activeMetric === m.id ? "is-active" : ""}`}
                style={{ "--metric-color": m.color }}
                onClick={() => setActiveMetric(m.id)}
              >
                <m.icon size={12} strokeWidth={1.5} />
                {t(`stats.tab_${m.id}`)}
              </button>
            ))}
          </div>

          {/* List */}
          {leaderboard.length === 0 ? (
            <motion.div
              className="stats-empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <TrendingUp size={36} strokeWidth={1} />
              <p>{t("stats.no_data")}</p>
            </motion.div>
          ) : (
            <div className="stats-lb-list">
              {leaderboard.map((item, i) => {
                const c = CATEGORIES[item.category];
                const pct = Math.round(((item[activeMetric] || 0) / maxVal) * 100);
                const metricColor = METRICS.find((m) => m.id === activeMetric)?.color;
                return (
                  <motion.button
                    key={item.name}
                    className="stats-lb-row"
                    style={{ "--cat-accent": c?.accent || "#444" }}
                    onClick={() => onSkill(item.name)}
                    initial={{ opacity: 0, x: isRTL ? 16 : -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: i * 0.035, ease: [0.22, 1, 0.36, 1] }}
                    whileHover={{ backgroundColor: "var(--surface-2)" }}
                  >
                    <span className="stats-lb-rank">#{i + 1}</span>
                    <span className="stats-lb-pip" />
                    <div className="stats-lb-info">
                      <span className="stats-lb-name">{item.name}</span>
                      <span className="stats-lb-cat-label">{c?.label || item.category}</span>
                    </div>
                    <div className="stats-lb-bar-col">
                      <div className="stats-lb-bar-track">
                        <motion.div
                          className="stats-lb-bar-fill"
                          style={{ "--metric-color": metricColor }}
                          initial={{ width: "0%" }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.7, delay: i * 0.035 + 0.15, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </div>
                    </div>
                    <span className="stats-lb-val">{fmtN(item[activeMetric] || 0)}</span>
                    <span className="stats-lb-arrow">
                      <ArrowIcon size={13} strokeWidth={1.5} />
                    </span>
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
