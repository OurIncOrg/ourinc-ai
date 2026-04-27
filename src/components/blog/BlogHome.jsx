"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Search, ArrowRight, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useApp } from "../../lib/useApp.js";
import { BLOG_POSTS, BLOG_CATEGORIES, BLOG_AUTHORS } from "../../data/blog.js";
import { useScrollReveal } from "../../hooks/useScrollReveal.js";
import BlogCard from "./BlogCard.jsx";

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export default function BlogHome({ onPost, onList, onEdit }) {
  const { t, isRTL } = useApp();
  const [searchQ, setSearchQ] = useState("");
  const featured = BLOG_POSTS.find((p) => p.featured) || BLOG_POSTS[0];
  const recent = BLOG_POSTS.filter((p) => !p.featured).slice(0, 6);
  const featuredCat = BLOG_CATEGORIES[featured.category];
  const featuredAuthor = BLOG_AUTHORS[featured.author];

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "-20%"]);

  const { ref: featuredRef, inView: featuredInView } = useScrollReveal(0.1);
  const { ref: recentRef, inView: recentInView } = useScrollReveal(0.05);

  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQ.trim()) onList({ q: searchQ.trim() });
  };

  return (
    <div className="blog-page">
      {/* ── HERO ── */}
      <section className="blog-home-hero blog-container" ref={heroRef}>
        <motion.div style={{ y: heroY }}>
          <motion.p
            className="blog-home-eyebrow"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            {t("blog.home.eyebrow")}
          </motion.p>
          <motion.h1
            className="blog-home-h1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            {t("blog.home.h1")}
          </motion.h1>
          <motion.p
            className="blog-home-sub"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {t("blog.home.sub")}
          </motion.p>
          <motion.form
            className="blog-search-form"
            onSubmit={handleSearch}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <input
              className="blog-search-input"
              placeholder={t("blog.home.search_placeholder")}
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
            />
            <button type="submit" className="blog-search-btn" aria-label="Search">
              <Arrow size={15} strokeWidth={2} />
            </button>
          </motion.form>
        </motion.div>
      </section>

      {/* ── FEATURED ── */}
      <section className="blog-section blog-container">
        <div className="blog-section-hdr">
          <h2 className="blog-section-title">{t("blog.home.featured")}</h2>
          <button className="blog-see-all" onClick={() => onList({})}>
            {t("blog.home.see_all")} →
          </button>
        </div>

        <motion.div
          ref={featuredRef}
          className="blog-featured-card"
          initial={{ opacity: 0, y: 32 }}
          animate={featuredInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            className="blog-featured-cover"
            style={{ background: featuredCat?.gradient }}
          >
            <span className="blog-featured-cat">{featuredCat?.label}</span>
            <span className="blog-featured-reading">{featured.readingTime} min read</span>
          </div>
          <div className="blog-featured-body">
            <div>
              <p className="blog-featured-label">{t("blog.home.featured")}</p>
              <h3 className="blog-featured-title">{featured.title}</h3>
              <p className="blog-featured-excerpt">{featured.excerpt}</p>
            </div>
            <div>
              <div className="blog-featured-meta" style={{ marginBottom: 20 }}>
                <div
                  className="blog-featured-author"
                  style={{ background: featuredAuthor?.color }}
                >
                  {featuredAuthor?.initials}
                </div>
                <span>{featuredAuthor?.name}</span>
                <span>·</span>
                <span className="blog-featured-date">{formatDate(featured.publishedAt)}</span>
              </div>
              <button className="blog-read-btn" onClick={() => onPost(featured.slug)}>
                {t("blog.home.read_more")} <Arrow size={14} strokeWidth={2} />
              </button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── LATEST ── */}
      <section className="blog-section blog-container">
        <div className="blog-section-hdr">
          <h2 className="blog-section-title">{t("blog.home.latest")}</h2>
          <button className="blog-see-all" onClick={() => onList({})}>
            {t("blog.home.see_all")} →
          </button>
        </div>

        <motion.div
          ref={recentRef}
          className="blog-posts-grid"
          initial="hidden"
          animate={recentInView ? "visible" : "hidden"}
          variants={{ visible: { transition: { staggerChildren: 0.07 } } }}
        >
          {recent.map((post, i) => (
            <BlogCard key={post.id} post={post} index={i} onClick={() => onPost(post.slug)} />
          ))}
        </motion.div>
      </section>

      {/* ── CTA ── */}
      <section className="blog-section blog-container" style={{ textAlign: "center", paddingBottom: "80px" }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}
        >
          <p style={{ color: "var(--ink-soft)", fontSize: 15 }}>
            {t("blog.home.all_posts_cta", { n: BLOG_POSTS.length })}
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
            <button className="btn-primary" onClick={() => onList({})}>
              {t("blog.home.see_all_btn")} <Arrow size={14} strokeWidth={2} />
            </button>
            <button className="btn-ghost" onClick={onEdit}>
              {t("blog.editor.new")}
            </button>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
