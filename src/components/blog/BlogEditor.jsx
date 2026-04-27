"use client";
import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Bold, Italic, Code, Quote, List, Link, Minus, Hash, Eye, Edit3, Save, Send, Trash2 } from "lucide-react";
import { useApp } from "../../lib/useApp.js";
import { BLOG_CATEGORIES } from "../../data/blog.js";
import { renderMd } from "../../lib/markdown.jsx";

const COVER_GRADIENTS = Object.values(BLOG_CATEGORIES).map((c) => c.gradient);

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function generateSlug(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default function BlogEditor({ existingPost = null, onSave, onBack }) {
  const { t, isRTL } = useApp();
  const BackArrow = isRTL ? ArrowRight : ArrowLeft;
  const textareaRef = useRef(null);

  const [activeTab, setActiveTab] = useState("editor"); // "editor" | "preview"
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [title, setTitle] = useState(existingPost?.title || "");
  const [excerpt, setExcerpt] = useState(existingPost?.excerpt || "");
  const [content, setContent] = useState(existingPost?.content || "");
  const [category, setCategory] = useState(existingPost?.category || Object.keys(BLOG_CATEGORIES)[0]);
  const [tagsRaw, setTagsRaw] = useState(existingPost?.tags?.join(", ") || "");
  const [featured, setFeatured] = useState(existingPost?.featured || false);
  const [coverIdx, setCoverIdx] = useState(
    existingPost ? COVER_GRADIENTS.indexOf(existingPost.coverGradient) || 0 : 0
  );

  const isDraft = !existingPost?.published;

  const insertAt = useCallback((before, after = "") => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const sel = content.slice(start, end);
    const replacement = before + (sel || "text") + after;
    const next = content.slice(0, start) + replacement + content.slice(end);
    setContent(next);
    setTimeout(() => {
      ta.focus();
      const newPos = start + before.length + (sel || "text").length;
      ta.setSelectionRange(newPos, newPos);
    }, 0);
  }, [content]);

  const insertLine = useCallback((prefix) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const lineStart = content.lastIndexOf("\n", start - 1) + 1;
    const next = content.slice(0, lineStart) + prefix + content.slice(lineStart);
    setContent(next);
    setTimeout(() => ta.focus(), 0);
  }, [content]);

  const TOOLBAR = [
    { icon: <Bold size={13} />, label: t("blog.editor.toolbar.bold"),   action: () => insertAt("**", "**") },
    { icon: <Italic size={13} />, label: t("blog.editor.toolbar.italic"), action: () => insertAt("*", "*") },
    { sep: true },
    { icon: <Hash size={13} />,  label: t("blog.editor.toolbar.h1"),    action: () => insertLine("# ") },
    { icon: <span style={{fontSize:11,fontWeight:700}}>H2</span>, label: t("blog.editor.toolbar.h2"), action: () => insertLine("## ") },
    { sep: true },
    { icon: <Code size={13} />,  label: t("blog.editor.toolbar.code"),  action: () => insertAt("`", "`") },
    { icon: <Quote size={13} />, label: t("blog.editor.toolbar.quote"), action: () => insertLine("> ") },
    { icon: <List size={13} />,  label: t("blog.editor.toolbar.list"),  action: () => insertLine("- ") },
    { icon: <Link size={13} />,  label: t("blog.editor.toolbar.link"),  action: () => insertAt("[", "](url)") },
    { icon: <Minus size={13} />, label: t("blog.editor.toolbar.hr"),    action: () => setContent((c) => c + "\n\n---\n\n") },
  ];

  const buildPost = (published) => ({
    id: existingPost?.id || generateId(),
    slug: existingPost?.slug || generateSlug(title),
    title: title.trim(),
    excerpt: excerpt.trim(),
    content,
    author: existingPost?.author || "ourinc-team",
    category,
    tags: tagsRaw.split(",").map((s) => s.trim()).filter(Boolean),
    publishedAt: existingPost?.publishedAt || new Date().toISOString().slice(0, 10),
    readingTime: Math.max(1, Math.ceil(content.split(" ").length / 200)),
    featured,
    coverGradient: COVER_GRADIENTS[coverIdx],
    published,
  });

  const handleSave = (published) => {
    if (!title.trim()) return;
    onSave(buildPost(published));
  };

  const handleDelete = () => {
    if (!existingPost) { onBack(); return; }
    onSave(null, existingPost.id); // null signals delete
  };

  return (
    <div className="blog-page">
      <div className="blog-editor-page">
        {/* Top bar */}
        <div className="blog-editor-topbar">
          <div className="blog-editor-topbar-left">
            <button className="btn-ghost" style={{ padding: "7px 12px" }} onClick={onBack}>
              <BackArrow size={14} strokeWidth={1.5} />
            </button>
            <span className="blog-editor-label">
              {existingPost ? t("blog.editor.edit") : t("blog.editor.new")}
            </span>
          </div>
          <input
            className="blog-editor-title-input"
            placeholder={t("blog.editor.title_placeholder")}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="blog-editor-actions">
            {existingPost && (
              confirmDelete ? (
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <span style={{ fontSize: 12, color: "var(--ink-soft)" }}>{t("blog.editor.confirm_delete")}</span>
                  <button className="btn-ghost" style={{ padding: "7px 10px", color: "var(--bad)" }} onClick={handleDelete}>
                    {t("blog.editor.delete")}
                  </button>
                  <button className="btn-ghost" style={{ padding: "7px 10px" }} onClick={() => setConfirmDelete(false)}>
                    {t("blog.editor.cancel")}
                  </button>
                </div>
              ) : (
                <button
                  className="btn-ghost"
                  style={{ padding: "7px 10px", color: "var(--ink-mute)" }}
                  onClick={() => setConfirmDelete(true)}
                  title={t("blog.editor.delete")}
                >
                  <Trash2 size={14} strokeWidth={1.5} />
                </button>
              )
            )}
            <button
              className="btn-ghost"
              onClick={() => handleSave(false)}
              disabled={!title.trim()}
            >
              <Save size={14} strokeWidth={1.5} />
              {t("blog.editor.save_draft")}
            </button>
            <button
              className="btn-primary"
              onClick={() => handleSave(true)}
              disabled={!title.trim()}
            >
              <Send size={14} strokeWidth={1.5} />
              {t("blog.editor.publish")}
            </button>
          </div>
        </div>

        {/* Layout */}
        <div className="blog-editor-layout">
          {/* Meta panel */}
          <aside className="blog-editor-meta-panel">
            <div className="blog-meta-field">
              <label className="blog-meta-label">{t("blog.editor.category")}</label>
              <select
                className="blog-meta-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {Object.entries(BLOG_CATEGORIES).map(([key, c]) => (
                  <option key={key} value={key}>{c.label}</option>
                ))}
              </select>
            </div>

            <div className="blog-meta-field">
              <label className="blog-meta-label">{t("blog.editor.excerpt_label", { fallback: "Excerpt" }) || "Excerpt"}</label>
              <textarea
                className="blog-meta-textarea"
                placeholder={t("blog.editor.excerpt_placeholder")}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
              />
            </div>

            <div className="blog-meta-field">
              <label className="blog-meta-label">{t("blog.editor.tags")}</label>
              <input
                className="blog-meta-input"
                placeholder={t("blog.editor.tags_placeholder")}
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
              />
            </div>

            <div className="blog-meta-field">
              <label className="blog-meta-label">{t("blog.editor.cover")}</label>
              <div className="blog-cover-swatches">
                {COVER_GRADIENTS.map((g, i) => (
                  <button
                    key={i}
                    className={`blog-cover-swatch ${coverIdx === i ? "is-active" : ""}`}
                    style={{ background: g }}
                    onClick={() => setCoverIdx(i)}
                    aria-label={`Cover style ${i + 1}`}
                  />
                ))}
              </div>
            </div>

            <div className="blog-meta-field">
              <div className="blog-meta-toggle" onClick={() => setFeatured((f) => !f)}>
                <span className="blog-meta-label" style={{ margin: 0 }}>{t("blog.editor.featured")}</span>
                <div className={`blog-meta-toggle-track ${featured ? "is-on" : ""}`}>
                  <div className="blog-meta-toggle-thumb" />
                </div>
              </div>
            </div>

            {/* Live preview of cover */}
            <div style={{
              height: 80,
              background: COVER_GRADIENTS[coverIdx],
              display: "flex", alignItems: "flex-end", padding: "10px 12px",
            }}>
              <span style={{
                fontFamily: "'JetBrains Mono', monospace", fontSize: 9,
                letterSpacing: "0.12em", textTransform: "uppercase",
                color: "rgba(255,255,255,0.8)", background: "rgba(0,0,0,0.45)",
                padding: "2px 8px",
              }}>
                {BLOG_CATEGORIES[category]?.label}
              </span>
            </div>
          </aside>

          {/* Editor main */}
          <div className="blog-editor-main">
            <div className="blog-editor-tabs">
              <button
                className={`blog-editor-tab ${activeTab === "editor" ? "is-active" : ""}`}
                onClick={() => setActiveTab("editor")}
              >
                <Edit3 size={13} strokeWidth={1.5} style={{ marginInlineEnd: 6 }} />
                {t("blog.editor.editor_tab")}
              </button>
              <button
                className={`blog-editor-tab ${activeTab === "preview" ? "is-active" : ""}`}
                onClick={() => setActiveTab("preview")}
              >
                <Eye size={13} strokeWidth={1.5} style={{ marginInlineEnd: 6 }} />
                {t("blog.editor.preview_tab")}
              </button>
            </div>

            {activeTab === "editor" && (
              <div className="blog-editor-toolbar">
                {TOOLBAR.map((btn, i) =>
                  btn.sep ? (
                    <div key={i} className="blog-toolbar-sep" />
                  ) : (
                    <button
                      key={i}
                      className="blog-toolbar-btn"
                      title={btn.label}
                      onClick={btn.action}
                      type="button"
                    >
                      {btn.icon}
                    </button>
                  )
                )}
              </div>
            )}

            <AnimatePresence mode="wait">
              {activeTab === "editor" ? (
                <motion.textarea
                  key="editor"
                  ref={textareaRef}
                  className="blog-editor-pane"
                  placeholder={t("blog.editor.content_placeholder")}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                />
              ) : (
                <motion.div
                  key="preview"
                  className="blog-editor-preview-pane blog-post-body"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  {content.trim()
                    ? renderMd(content)
                    : <p className="blog-editor-empty">{t("blog.editor.content_placeholder")}</p>}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
