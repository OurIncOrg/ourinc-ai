"use client";
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, ArrowLeft, ArrowRight } from "lucide-react";
import { useApp } from "../../lib/useApp.js";
import { BLOG_POSTS, BLOG_CATEGORIES } from "../../data/blog.js";
import { useScrollReveal } from "../../hooks/useScrollReveal.js";
import BlogCard from "./BlogCard.jsx";

const PAGE_SIZE = 9;

export default function BlogList({ initialQ = "", initialCat = "all", onPost, onBack, extraPosts = [] }) {
  const { t, isRTL } = useApp();
  const [q, setQ] = useState(initialQ);
  const [cat, setCat] = useState(initialCat);
  const [page, setPage] = useState(1);

  const BackArrow = isRTL ? ArrowRight : ArrowLeft;

  const allPosts = useMemo(() => {
    const merged = [...extraPosts, ...BLOG_POSTS];
    const seen = new Set();
    return merged.filter((p) => { if (seen.has(p.id)) return false; seen.add(p.id); return true; });
  }, [extraPosts]);

  const filtered = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return allPosts.filter((p) => {
      if (cat !== "all" && p.category !== cat) return false;
      if (!ql) return true;
      return (
        p.title.toLowerCase().includes(ql) ||
        p.excerpt.toLowerCase().includes(ql) ||
        (p.content || "").toLowerCase().includes(ql) ||
        p.tags.some((tg) => tg.toLowerCase().includes(ql))
      );
    });
  }, [allPosts, q, cat]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const resetCat = (newCat) => { setCat(newCat); setPage(1); };
  const resetQ = (newQ) => { setQ(newQ); setPage(1); };

  const { ref: hdrRef, inView: hdrInView } = useScrollReveal(0.1);

  return (
    <div className="blog-page">
      <div className="blog-container">

        {/* Back bar */}
        <div className="blog-back-bar">
          <button className="btn-ghost" style={{ padding: "7px 14px", fontSize: 13 }} onClick={onBack}>
            <BackArrow size={14} strokeWidth={1.5} /> {t("blog.post.back")}
          </button>
        </div>

        {/* Header */}
        <motion.div
          ref={hdrRef}
          className="blog-list-hero"
          initial={{ opacity: 0, y: 20 }}
          animate={hdrInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 className="blog-list-h1">{t("blog.list.h1")}</h1>
          <p className="blog-list-sub">{t("blog.list.sub", { n: allPosts.length })}</p>
        </motion.div>

        {/* Filter bar */}
        <motion.div
          className="blog-filter-bar"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="blog-filter-search">
            <Search size={14} strokeWidth={1.5} style={{ color: "var(--ink-mute)", flexShrink: 0 }} />
            <input
              value={q}
              onChange={(e) => resetQ(e.target.value)}
              placeholder={t("blog.home.search_placeholder")}
            />
            {q && (
              <button
                onClick={() => resetQ("")}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--ink-mute)", display: "flex" }}
              >
                <X size={13} />
              </button>
            )}
          </div>
          <div className="blog-cat-filter">
            <button
              className={`blog-cat-btn ${cat === "all" ? "is-active" : ""}`}
              style={cat === "all" ? { background: "var(--teal)", color: "#000" } : {}}
              onClick={() => resetCat("all")}
            >
              {t("blog.list.all")}
            </button>
            {Object.entries(BLOG_CATEGORIES).map(([key, c]) => (
              <button
                key={key}
                className={`blog-cat-btn ${cat === key ? "is-active" : ""}`}
                style={cat === key ? { background: c.accent, color: "#000", borderColor: c.accent } : {}}
                onClick={() => resetCat(key)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Result count */}
        <p className="blog-result-count">
          {t("blog.list.results", { n: filtered.length, s: filtered.length === 1 ? "" : "s" })}
        </p>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="blog-no-results">
            <p>{t("blog.list.no_results")}</p>
            <button className="btn-ghost" onClick={() => { resetQ(""); resetCat("all"); }}>
              {t("list.reset")}
            </button>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${cat}-${q}-${page}`}
              className="blog-posts-grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              {paged.map((post, i) => (
                <BlogCard key={post.id} post={post} index={i} onClick={() => onPost(post.slug)} />
              ))}
            </motion.div>
          </AnimatePresence>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="blog-pagination">
            <button
              className="blog-page-btn"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              {isRTL ? "›" : "‹"}
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i + 1}
                className={`blog-page-btn ${page === i + 1 ? "is-active" : ""}`}
                onClick={() => setPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}
            <button
              className="blog-page-btn"
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              {isRTL ? "‹" : "›"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
