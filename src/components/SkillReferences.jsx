"use client";
import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, X, Search, ExternalLink, Mail, Globe, Tag,
  Loader, ChevronLeft, ChevronRight, Trash2, Check,
} from "lucide-react";
import { useApp } from "../lib/useApp.js";
import { api } from "../lib/api.js";
import { INDEX } from "../lib/helpers.js";

const ALL_SKILL_NAMES = [...new Set(INDEX.map((s) => s.name))].sort();

// ── Reference Card ──────────────────────────────────────────
function RefCard({ item: r, onDelete, canDelete, onView }) {
  const { t } = useApp();
  const [deleting, setDeleting] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);

  async function handleDelete(e) {
    e.stopPropagation();
    if (!confirmDel) { setConfirmDel(true); return; }
    setDeleting(true);
    try { await api.references.remove(r.id); onDelete(r.id); }
    catch { setDeleting(false); setConfirmDel(false); }
  }

  const date = new Date(r.created_at).toLocaleDateString(undefined, {
    year: "numeric", month: "short", day: "numeric",
  });

  return (
    <motion.div
      className="ref-card"
      onClick={() => onView?.(r)}
      style={{ cursor: "pointer" }}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Domain header */}
      <div className="ref-card-head">
        <span className="ref-domain">
          <Globe size={11} strokeWidth={1.5} />
          {r.domain || new URL(r.url).hostname.replace(/^www\./, "")}
        </span>
        <span className="ref-date">{date}</span>
      </div>

      {/* Title + description */}
      <h3 className="ref-title">{r.title}</h3>
      {r.description && <p className="ref-desc">{r.description}</p>}

      {/* Owner email */}
      {r.owner_email && (
        <div className="ref-owner" onClick={(e) => e.stopPropagation()}>
          <Mail size={12} strokeWidth={1.5} />
          <a href={`mailto:${r.owner_email}`} className="ref-email">{r.owner_email}</a>
        </div>
      )}

      {/* Skills tagged */}
      {r.skill_names?.length > 0 && (
        <div className="ref-skills">
          <Tag size={11} strokeWidth={1.5} style={{ flexShrink: 0, marginTop: 1 }} />
          <div className="ref-skill-tags">
            {r.skill_names.slice(0, 5).map((s) => (
              <span key={s} className="ref-skill-tag">{s}</span>
            ))}
            {r.skill_names.length > 5 && (
              <span className="ref-skill-tag" style={{ opacity: 0.6 }}>+{r.skill_names.length - 5}</span>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="ref-card-foot" onClick={(e) => e.stopPropagation()}>
        <a
          href={r.url}
          target="_blank"
          rel="noopener noreferrer"
          className="ref-view-btn"
          onClick={(e) => e.stopPropagation()}
        >
          {t("refs.view")} <ExternalLink size={12} strokeWidth={1.5} />
        </a>
        {canDelete && (
          confirmDel ? (
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <span style={{ fontSize: 11, color: "var(--ink-soft)" }}>Sure?</span>
              <button className="ref-del-btn ref-del-confirm" onClick={handleDelete} disabled={deleting}>
                {deleting ? <Loader size={11} className="auth-spinner" /> : <Check size={11} />}
              </button>
              <button className="ref-del-btn" onClick={(e) => { e.stopPropagation(); setConfirmDel(false); }}>
                <X size={11} />
              </button>
            </div>
          ) : (
            <button className="ref-del-btn" onClick={handleDelete} title={t("refs.delete")}>
              <Trash2 size={13} strokeWidth={1.5} />
            </button>
          )
        )}
      </div>
    </motion.div>
  );
}

// ── Skill Picker ────────────────────────────────────────────
function SkillPicker({ selected, onChange }) {
  const { t } = useApp();
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return ql ? ALL_SKILL_NAMES.filter((s) => s.toLowerCase().includes(ql)) : ALL_SKILL_NAMES;
  }, [q]);

  const toggle = (name) => {
    onChange(
      selected.includes(name)
        ? selected.filter((s) => s !== name)
        : [...selected, name]
    );
  };

  return (
    <div className="skill-picker">
      <div className="skill-picker-search">
        <Search size={12} strokeWidth={1.5} style={{ color: "var(--ink-mute)", flexShrink: 0 }} />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("refs.skills_ph")}
        />
        {q && (
          <button onClick={() => setQ("")} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", color: "var(--ink-mute)" }}>
            <X size={11} />
          </button>
        )}
      </div>
      <div className="skill-picker-list">
        {filtered.slice(0, 80).map((name) => (
          <label key={name} className={`skill-picker-item ${selected.includes(name) ? "is-checked" : ""}`}>
            <input
              type="checkbox"
              checked={selected.includes(name)}
              onChange={() => toggle(name)}
            />
            {name}
          </label>
        ))}
      </div>
      {selected.length > 0 && (
        <div className="skill-picker-selected">
          {selected.map((s) => (
            <span key={s} className="ref-skill-tag is-selected">
              {s}
              <button onClick={() => toggle(s)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, lineHeight: 1, color: "inherit", marginInlineStart: 4 }}>
                <X size={10} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Add Form ────────────────────────────────────────────────
function AddForm({ onSave, onClose }) {
  const { t } = useApp();
  const [url,        setUrl]        = useState("");
  const [title,      setTitle]      = useState("");
  const [desc,       setDesc]       = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [skills,     setSkills]     = useState([]);
  const [detectedEmails, setDetectedEmails] = useState([]);
  const [fetching,   setFetching]   = useState(false);
  const [saving,     setSaving]     = useState(false);
  const [fetchErr,   setFetchErr]   = useState("");
  const [saveErr,    setSaveErr]    = useState("");
  const [fetched,    setFetched]    = useState(false);
  const [matchCount, setMatchCount] = useState(0);

  const handleFetch = useCallback(async () => {
    if (!url.trim()) return;
    setFetching(true);
    setFetchErr("");
    try {
      const data = await api.references.fetch(url);
      setTitle(data.title || "");
      setDesc(data.description || "");
      setDetectedEmails(data.emails || []);
      if (data.emails?.length) setOwnerEmail(data.emails[0]);
      if (data.matchedSkills?.length) {
        setSkills(data.matchedSkills);
        setMatchCount(data.matchedSkills.length);
      }
      setFetched(true);
    } catch (err) {
      setFetchErr(err.message || t("refs.err_url"));
    } finally {
      setFetching(false);
    }
  }, [url, t]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!url.trim()) return setSaveErr(t("refs.err_url"));
    if (!title.trim()) return setSaveErr(t("refs.err_title"));
    setSaving(true);
    setSaveErr("");
    try {
      const ref = await api.references.create({
        url, title, description: desc, owner_email: ownerEmail, skill_names: skills,
      });
      onSave(ref);
    } catch (err) {
      setSaveErr(err.message || "Save failed");
      setSaving(false);
    }
  };

  return (
    <motion.div
      className="ref-form-panel"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="ref-form-header">
        <div>
          <h2 className="ref-form-title">{t("refs.form_title")}</h2>
          <p className="ref-form-sub">{t("refs.form_sub")}</p>
        </div>
        <button className="auth-close" onClick={onClose}><X size={16} strokeWidth={1.5} /></button>
      </div>

      <form onSubmit={handleSave}>
        {/* URL row */}
        <div className="ref-form-field">
          <label>{t("refs.url_label")}</label>
          <div className="ref-url-row">
            <input
              type="url"
              placeholder={t("refs.url_ph")}
              value={url}
              onChange={(e) => { setUrl(e.target.value); setFetched(false); }}
              required
            />
            <button
              type="button"
              className="btn-primary ref-fetch-btn"
              onClick={handleFetch}
              disabled={fetching || !url.trim()}
            >
              {fetching
                ? <><Loader size={13} className="auth-spinner" /> {t("refs.fetching")}</>
                : <>{t("refs.fetch_btn")}</>}
            </button>
          </div>
          {fetchErr && <p className="auth-error" style={{ marginTop: 6 }}>{fetchErr}</p>}
          {matchCount > 0 && (
            <p style={{ fontSize: 12, color: "var(--teal)", margin: "6px 0 0" }}>
              ✓ {t("refs.matched", { n: matchCount, s: matchCount === 1 ? "" : "s" })}
            </p>
          )}
        </div>

        {/* Title */}
        <div className="ref-form-field">
          <label>{t("refs.title_label")}</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        {/* Description */}
        <div className="ref-form-field">
          <label>{t("refs.desc_label")}</label>
          <textarea
            className="ref-form-textarea"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            rows={3}
          />
        </div>

        {/* Owner email */}
        <div className="ref-form-field">
          <label>{t("refs.owner_label")}</label>
          {detectedEmails.length > 0 && (
            <div className="ref-detected-emails">
              <span style={{ fontSize: 11, color: "var(--ink-soft)" }}>{t("refs.detected_emails")}</span>
              {detectedEmails.map((e) => (
                <button
                  key={e}
                  type="button"
                  className={`ref-email-pill ${ownerEmail === e ? "is-active" : ""}`}
                  onClick={() => setOwnerEmail(e)}
                >
                  {e}
                </button>
              ))}
            </div>
          )}
          <input
            type="email"
            placeholder={t("refs.owner_ph")}
            value={ownerEmail}
            onChange={(e) => setOwnerEmail(e.target.value)}
          />
        </div>

        {/* Skills picker */}
        <div className="ref-form-field">
          <label>{t("refs.skills_label")}</label>
          <SkillPicker selected={skills} onChange={setSkills} />
        </div>

        {saveErr && <p className="auth-error">{saveErr}</p>}

        <div className="ref-form-actions">
          <button type="button" className="btn-ghost" onClick={onClose}>{t("refs.cancel")}</button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving
              ? <><Loader size={13} className="auth-spinner" /> {t("refs.saving")}</>
              : t("refs.save")}
          </button>
        </div>
      </form>
    </motion.div>
  );
}

// ── Main screen ─────────────────────────────────────────────
const PAGE_SIZE = 12;

export default function SkillReferences({ onView }) {
  const { t, user } = useApp();
  const [refs,     setRefs]     = useState([]);
  const [total,    setTotal]    = useState(0);
  const [pages,    setPages]    = useState(1);
  const [page,     setPage]     = useState(1);
  const [q,        setQ]        = useState("");
  const [loading,  setLoading]  = useState(true);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async (p = 1, query = q) => {
    setLoading(true);
    try {
      const data = await api.references.list({ page: p, q: query });
      setRefs(data.refs);
      setTotal(data.total);
      setPages(data.pages);
      setPage(p);
    } catch {
      setRefs([]);
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => { load(1, q); }, [q]); // eslint-disable-line

  const handleDelete = (id) => {
    setRefs((prev) => prev.filter((r) => r.id !== id));
    setTotal((n) => n - 1);
  };

  const handleSave = (ref) => {
    setRefs((prev) => [ref, ...prev]);
    setTotal((n) => n + 1);
    setShowForm(false);
  };

  return (
    <div className="refs-page">
      {/* Hero */}
      <section className="refs-hero blog-container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="blog-home-eyebrow">{t("refs.eyebrow")}</p>
          <h1 className="refs-h1">{t("refs.h1")}</h1>
          <p className="refs-sub">{t("refs.sub")}</p>
        </motion.div>
      </section>

      <div className="blog-container">
        {/* Toolbar */}
        <div className="refs-toolbar">
          <div className="blog-filter-search">
            <Search size={14} strokeWidth={1.5} style={{ color: "var(--ink-mute)", flexShrink: 0 }} />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("refs.search_ph")}
            />
            {q && (
              <button onClick={() => setQ("")} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--ink-mute)", display: "flex" }}>
                <X size={13} />
              </button>
            )}
          </div>
          <button
            className="btn-primary refs-add-btn"
            onClick={() => setShowForm(true)}
          >
            <Plus size={14} strokeWidth={2} />
            {t("refs.add_btn")}
          </button>
        </div>

        {!loading && (
          <p className="blog-result-count">
            {t("refs.n_refs", { n: total, s: total === 1 ? "" : "s" })}
          </p>
        )}

        {/* Add form */}
        <AnimatePresence>
          {showForm && (
            <AddForm
              onSave={handleSave}
              onClose={() => setShowForm(false)}
            />
          )}
        </AnimatePresence>

        {/* Grid */}
        {loading ? (
          <div className="refs-loading">
            <Loader size={22} className="auth-spinner" style={{ color: "var(--ink-mute)" }} />
          </div>
        ) : refs.length === 0 ? (
          <div className="blog-no-results">
            <p>{q ? t("refs.no_results") : t("refs.no_refs")}</p>
            {q && (
              <button className="btn-ghost" onClick={() => setQ("")}>{t("refs.reset")}</button>
            )}
          </div>
        ) : (
          <div className="refs-grid">
            {refs.map((r) => (
              <RefCard
                key={r.id}
                item={r}
                onDelete={handleDelete}
                canDelete={!!user}
                onView={onView}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="blog-pagination">
            <button
              className="blog-page-btn"
              disabled={page === 1}
              onClick={() => load(page - 1)}
            >
              <ChevronLeft size={14} strokeWidth={1.5} />
            </button>
            {Array.from({ length: pages }, (_, i) => (
              <button
                key={i + 1}
                className={`blog-page-btn ${page === i + 1 ? "is-active" : ""}`}
                onClick={() => load(i + 1)}
              >
                {i + 1}
              </button>
            ))}
            <button
              className="blog-page-btn"
              disabled={page === pages}
              onClick={() => load(page + 1)}
            >
              <ChevronRight size={14} strokeWidth={1.5} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
