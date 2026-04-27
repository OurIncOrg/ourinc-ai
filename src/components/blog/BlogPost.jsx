"use client";
import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Copy, Check, Clock, Calendar, Tag, Send, MessageCircle } from "lucide-react";
import { useApp } from "../../lib/useApp.js";
import { BLOG_POSTS, BLOG_CATEGORIES, BLOG_AUTHORS } from "../../data/blog.js";
import { renderMd } from "../../lib/markdown.jsx";
import BlogCard from "./BlogCard.jsx";

const API_BASE = "http://localhost:3001";

function BlogComments({ slug }) {
  const { t, lang, isRTL, user, token } = useApp();
  const [comments, setComments] = useState([]);
  const [body, setBody]         = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/api/community/comments/${encodeURIComponent(slug)}`)
      .then(r => r.json())
      .then(d => setComments(Array.isArray(d) ? d : []))
      .catch(() => {});
  }, [slug]);

  const submit = async () => {
    if (!body.trim() || submitting) return;
    setSubmitting(true);
    const res = await fetch(`${API_BASE}/api/community/comments/${encodeURIComponent(slug)}`, {
      method: "POST",
      headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ body: body.trim(), lang }),
    });
    if (res.ok) {
      const data = await res.json();
      setComments(prev => [...prev, { id: data.id, body: body.trim(), author_name: user.name, created_at: new Date().toISOString(), replies: [] }]);
      setBody("");
    }
    setSubmitting(false);
  };

  return (
    <div className="blog-comments" dir={isRTL ? "rtl" : "ltr"}>
      <h3 className="blog-comments-title">
        <MessageCircle size={16} strokeWidth={1.5} />
        {t("comments.title")} ({comments.length})
      </h3>

      {comments.length === 0 && <p className="blog-comments-empty">{t("comments.no_comments")}</p>}

      {comments.map(c => (
        <div key={c.id} className="blog-comment">
          <div className="blog-comment-meta">
            <strong>{c.author_name}</strong>
            <span>{new Date(c.created_at).toLocaleDateString()}</span>
          </div>
          <p className="blog-comment-body">{c.body}</p>
          {c.replies?.map(r => (
            <div key={r.id} className="blog-comment blog-comment-reply">
              <div className="blog-comment-meta"><strong>{r.author_name}</strong></div>
              <p className="blog-comment-body">{r.body}</p>
            </div>
          ))}
        </div>
      ))}

      {token ? (
        <div className="blog-comment-form">
          <textarea
            className="ff-input blog-comment-input"
            placeholder={t("comments.placeholder")}
            value={body}
            onChange={e => setBody(e.target.value)}
            rows={3}
            dir={isRTL ? "rtl" : "ltr"}
          />
          <button className="blog-comment-btn" onClick={submit} disabled={!body.trim() || submitting}>
            {submitting ? <span className="run-spinner" /> : <Send size={13} strokeWidth={2} />}
            {t("comments.submit")}
          </button>
        </div>
      ) : (
        <p className="blog-comments-login">{t("comments.login_to_comment")}</p>
      )}
    </div>
  );
}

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

      {/* Comments */}
      <div className="blog-container">
        <BlogComments slug={slug} />
      </div>
    </div>
  );
}
