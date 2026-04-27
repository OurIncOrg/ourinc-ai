"use client";
import { useState, useEffect, useCallback } from "react";
import { ExternalLink, Globe, RefreshCw, ChevronDown } from "lucide-react";
import { useApp } from "../../src/lib/useApp.js";
import { ARAB_COUNTRIES } from "../../src/data/modifiers.js";

const API_BASE = "http://localhost:3001";
const SUBREGIONS = [
  { id: "all",          labelKey: "all_countries" },
  { id: "gulf",         label: { en: "Gulf · GCC", ar: "الخليج · دول مجلس التعاون", fr: "Golfe · CCG" } },
  { id: "levant",       label: { en: "Levant",      ar: "بلاد الشام",                fr: "Levant" } },
  { id: "north-africa", label: { en: "North Africa", ar: "شمال أفريقيا",             fr: "Afrique du Nord" } },
  { id: "other",        label: { en: "Other Arab",   ar: "الدول العربية الأخرى",     fr: "Autres pays arabes" } },
];

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(h / 24);
  if (d > 0) return `${d}d ago`;
  if (h > 0) return `${h}h ago`;
  return "Just now";
}

function NewsCard({ item, lang, isRTL }) {
  return (
    <article className="news-card" dir={isRTL ? "rtl" : "ltr"}>
      {item.image_url && (
        <div className="news-card-img">
          <img src={item.image_url} alt="" loading="lazy" />
        </div>
      )}
      <div className="news-card-body">
        <div className="news-card-meta">
          <span className="news-card-source">{item.source_name}</span>
          <span className="news-card-time">{timeAgo(item.published_at)}</span>
        </div>
        <h3 className="news-card-title">
          <a href={item.original_url} target="_blank" rel="noopener noreferrer">
            {item.title}
          </a>
        </h3>
        <p className="news-card-summary">{item.summary}</p>
        {item.mena_relevance && (
          <div className="news-card-mena">
            <Globe size={11} strokeWidth={1.5} />
            <span>{item.mena_relevance}</span>
          </div>
        )}
        <div className="news-card-tags">
          {JSON.parse(item.country_tags || "[]").map(code => {
            const c = ARAB_COUNTRIES.find(x => x.code === code);
            return c ? <span key={code} className="news-tag">{c.flag} {c.name}</span> : null;
          })}
          {JSON.parse(item.industry_tags || "[]").slice(0, 2).map(t => (
            <span key={t} className="news-tag news-tag-industry">{t}</span>
          ))}
        </div>
        <a href={item.original_url} target="_blank" rel="noopener noreferrer" className="news-card-link">
          {lang === "ar" ? "اقرأ المقال" : lang === "fr" ? "Lire l'article" : "Read article"}
          <ExternalLink size={11} strokeWidth={1.5} />
        </a>
      </div>
    </article>
  );
}

export default function NewsClient() {
  const { t, lang, isRTL } = useApp();
  const [items, setItems]             = useState([]);
  const [total, setTotal]             = useState(0);
  const [offset, setOffset]           = useState(0);
  const [loading, setLoading]         = useState(false);
  const [country, setCountry]         = useState("");
  const [subregion, setSubregion]     = useState("all");

  const load = useCallback(async (reset = false) => {
    setLoading(true);
    const off = reset ? 0 : offset;
    const params = new URLSearchParams({ lang, limit: 18, offset: off });
    if (country) params.set("country", country);
    try {
      const res = await fetch(`${API_BASE}/api/news?${params}`);
      const data = await res.json();
      setItems(prev => reset ? data.items : [...prev, ...data.items]);
      setTotal(data.total);
      setOffset(off + data.items.length);
    } catch {}
    setLoading(false);
  }, [lang, country, offset]);

  useEffect(() => { load(true); setOffset(0); }, [lang, country]);

  const subregionCountries = subregion === "all"
    ? ARAB_COUNTRIES
    : ARAB_COUNTRIES.filter(c => c.subregion === subregion);

  return (
    <div className="news-page" dir={isRTL ? "rtl" : "ltr"}>
      <div className="news-header">
        <div className="news-header-text">
          <h1 className="news-h1">{t("news.title")}</h1>
          <p className="news-sub">{t("news.sub")}</p>
        </div>
      </div>

      {/* Subregion tabs */}
      <div className="news-filters">
        <div className="news-subregion-tabs">
          {SUBREGIONS.map(s => (
            <button
              key={s.id}
              className={`news-sr-tab ${subregion === s.id ? "is-active" : ""}`}
              onClick={() => { setSubregion(s.id); setCountry(""); }}
            >
              {s.id === "all" ? t("news.all_countries") : (s.label[lang] || s.label.en)}
            </button>
          ))}
        </div>

        {/* Country pills */}
        {subregion !== "all" && (
          <div className="news-country-pills">
            <button
              className={`news-country-pill ${!country ? "is-active" : ""}`}
              onClick={() => setCountry("")}
            >
              {t("news.all_countries")}
            </button>
            {subregionCountries.map(c => (
              <button
                key={c.code}
                className={`news-country-pill ${country === c.code ? "is-active" : ""}`}
                onClick={() => setCountry(c.code === country ? "" : c.code)}
              >
                {c.flag} {lang === "ar" ? c.nameAr : lang === "fr" ? c.nameFr : c.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Grid */}
      {loading && items.length === 0 ? (
        <div className="news-loading">
          <RefreshCw size={20} className="spin" />
          <span>{lang === "ar" ? "جارٍ التحميل…" : lang === "fr" ? "Chargement…" : "Loading…"}</span>
        </div>
      ) : items.length === 0 ? (
        <p className="news-empty">{t("news.no_items")}</p>
      ) : (
        <>
          <div className="news-grid">
            {items.map(item => (
              <NewsCard key={item.id} item={item} lang={lang} isRTL={isRTL} />
            ))}
          </div>
          {items.length < total && (
            <div className="news-load-more">
              <button className="btn-out" onClick={() => load(false)} disabled={loading}>
                {loading ? <span className="run-spinner" /> : <ChevronDown size={14} strokeWidth={1.5} />}
                {t("news.load_more")}
              </button>
            </div>
          )}
        </>
      )}

      <p className="news-auto-note">{t("news.auto_note")}</p>
    </div>
  );
}
