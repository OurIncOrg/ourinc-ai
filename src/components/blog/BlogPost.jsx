"use client";
import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Copy, Check, Clock, Calendar, Tag } from "lucide-react";
import { useApp } from "../../lib/useApp.js";
import { BLOG_POSTS, BLOG_CATEGORIES, BLOG_AUTHORS } from "../../data/blog.js";
import { renderMd } from "../../lib/markdown.jsx";
import BlogCard from "./BlogCard.jsx";

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

function extractToc(content) {
  const headings = [];
  for (const line of content.split("\n")) {
    const m = line.match(/^(#{2,3})\s+(.+)$/);
    if (m) headings.push({ level: m[1].length, text: m[2] });
  }
  return headings;
}

export default function BlogPost({ slug, onBack, onPost, onTag, extraPosts = [] }) {
  const { t, isRTL } = useApp();
  const [linkCopied, setLinkCopied] = useState(false);

  const BackArrow = isRTL ? ArrowRight : ArrowLeft;

  const allPosts = useMemo(() => {
    const merged = [...extraPosts, ...BLOG_POSTS];
    const seen = new Set();
    return merged.filter((p) => { if (seen.has(p.id)) return false; seen.add(p.id); return true; });
  }, [extraPosts]);

  const post = allPosts.find((p) => p.slug === slug);
  if (!post) {
    return (
      <div className="blog-page" style={{ textAlign: "center", padding: "80px 24px" }}>
        <p style={{ color: "var(--ink-soft)", marginBottom: 16 }}>Post not found.</p>
        <button className="btn-ghost" onClick={onBack}>{t("blog.post.back")}</button>
      </div>
    );
  }

  const cat = BLOG_CATEGORIES[post.category];
  const author = BLOG_AUTHORS[post.author];
  const toc = extractToc(post.content || "");
  const related = allPosts.filter((p) => p.slug !== slug && (p.category === post.category || p.tags.some((tg) => post.tags.includes(tg)))).slice(0, 3);
  const rendered = renderMd(post.content || "");

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  return (
    <div className="blog-post-page">
      {/* Breadcrumb */}
      <div className="blog-container" style={{ paddingTop: 20, paddingBottom: 0 }}>
        <div className="blog-breadcrumb">
          <button className="blog-breadcrumb-link" onClick={onBack}>{t("blog.post.back")}</button>
          <span className="blog-breadcrumb-sep">/</span>
          <span style={{ color: "var(--teal)" }}>{cat?.label || post.category}</span>
          <span className="blog-breadcrumb-sep">/</span>
          <span style={{
            color: "var(--ink-soft)", maxWidth: "24ch", overflow: "hidden",
            textOverflow: "ellipsis", whiteSpace: "nowrap"
          }}>
            {post.title}
          </span>
        </div>
      </div>

      {/* Cover */}
      <motion.div
        className="blog-post-cover"
        style={{ background: cat?.gradient }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <div className="blog-post-cover-overlay" />
        <div className="blog-post-cover-content">
          <div className="blog-post-cover-cat">
            <span>{cat?.label || post.category}</span>
          </div>
          <h1 className="blog-post-cover-title">{post.title}</h1>
          <div className="blog-post-cover-meta">
            <span>{author?.name}</span>
            <span className="blog-post-cover-sep">·</span>
            <Calendar size={12} strokeWidth={1.5} />
            <span>{formatDate(post.publishedAt)}</span>
            <span className="blog-post-cover-sep">·</span>
            <Clock size={12} strokeWidth={1.5} />
            <span>{t("blog.post.read_time", { n: post.readingTime })}</span>
          </div>
        </div>
      </motion.div>

      {/* Content + Sidebar */}
      <motion.div
        className="blog-post-layout"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Main content */}
        <div>
          {/* Tags */}
          {post.tags?.length > 0 && (
            <div className="blog-post-tags">
              {post.tags.map((tg) => (
                <button key={tg} className="blog-tag" onClick={() => onTag?.(tg)}>{tg}</button>
              ))}
            </div>
          )}

          {/* Body */}
          <div className="blog-post-body">{rendered}</div>

          <hr className="blog-post-divider" />

          {/* Share */}
          <div className="blog-post-share">
            <span className="blog-share-label">{t("blog.post.share")}</span>
            <button
              className={`blog-share-btn ${linkCopied ? "is-copied" : ""}`}
              onClick={copyLink}
            >
              {linkCopied ? <Check size={13} /> : <Copy size={13} />}
              {linkCopied ? t("blog.post.link_copied") : t("blog.post.copy_link")}
            </button>
          </div>

          {/* Author card */}
          <div className="blog-author-card">
            <div
              className="blog-author-avatar-lg"
              style={{ background: author?.color || "#14b8a6" }}
            >
              {author?.initials || "?"}
            </div>
            <div>
              <p className="blog-author-name">
                {t("blog.post.by")} {author?.name}
              </p>
              <p className="blog-author-bio">{author?.bio}</p>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="blog-post-sidebar">
          {/* Table of contents */}
          {toc.length > 0 && (
            <div className="blog-sidebar-widget">
              <p className="blog-sidebar-widget-title">{t("blog.post.toc")}</p>
              <ul className="blog-toc-list">
                {toc.map((h, i) => (
                  <li
                    key={i}
                    className="blog-toc-item"
                    style={{ paddingInlineStart: h.level === 3 ? 24 : 12 }}
                  >
                    {h.text}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Related in sidebar */}
          {related.length > 0 && (
            <div className="blog-sidebar-widget">
              <p className="blog-sidebar-widget-title">{t("blog.post.related")}</p>
              <div className="blog-sidebar-related">
                {related.map((rp) => {
                  const rc = BLOG_CATEGORIES[rp.category];
                  return (
                    <div key={rp.id} className="blog-sidebar-post" onClick={() => onPost(rp.slug)}>
                      <div
                        className="blog-sidebar-thumb"
                        style={{ background: rc?.gradient || "#1e1b4b" }}
                      />
                      <div>
                        <p className="blog-sidebar-post-title">{rp.title}</p>
                        <p className="blog-sidebar-post-meta">{rp.readingTime} min read</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Post meta widget */}
          <div className="blog-sidebar-widget">
            <p className="blog-sidebar-widget-title">{t("blog.post.details")}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 12, color: "var(--ink-soft)" }}>
              <div style={{ display: "flex", gap: 8 }}>
                <Calendar size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{formatDate(post.publishedAt)}</span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <Clock size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{t("blog.post.read_time", { n: post.readingTime })}</span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <Tag size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{post.tags.join(", ")}</span>
              </div>
            </div>
          </div>
        </aside>
      </motion.div>

      {/* Related posts full section */}
      {related.length > 0 && (
        <div className="blog-related-section blog-container">
          <div className="blog-related-hdr">
            <h2 className="blog-related-title">{t("blog.post.related")}</h2>
          </div>
          <div className="blog-posts-grid">
            {related.map((rp, i) => (
              <BlogCard key={rp.id} post={rp} index={i} onClick={() => onPost(rp.slug)} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
