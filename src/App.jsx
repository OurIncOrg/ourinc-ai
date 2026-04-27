import { useState, useMemo, useEffect, useCallback } from "react";
import Navbar from "./components/Navbar.jsx";
import LandingPage from "./components/LandingPage.jsx";
import ListView from "./components/ListView.jsx";
import DetailView from "./components/DetailView.jsx";
import BlogHome from "./components/blog/BlogHome.jsx";
import BlogList from "./components/blog/BlogList.jsx";
import BlogPost from "./components/blog/BlogPost.jsx";
import BlogEditor from "./components/blog/BlogEditor.jsx";
import SkillReferences from "./components/SkillReferences.jsx";
import ReferenceDetail from "./components/ReferenceDetail.jsx";
import StatsPage from "./components/StatsPage.jsx";
import { INDEX, CATEGORIES, defaultsFor } from "./lib/helpers.js";
import { DEFAULT_MODS } from "./data/modifiers.js";

function loadBlogPosts() {
  try { return JSON.parse(localStorage.getItem("ourinc-blog-posts") || "[]"); }
  catch { return []; }
}

function saveBlogPosts(posts) {
  localStorage.setItem("ourinc-blog-posts", JSON.stringify(posts));
}

export default function App() {
  const [view, setView] = useState({ type: "home" });
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  const [formState, setFormState] = useState({});
  const [modifierState, setModifierState] = useState({});
  const [apiKey, setApiKeyRaw] = useState(() => localStorage.getItem("anthropic_key") || "");
  const [localPosts, setLocalPosts] = useState(loadBlogPosts);

  const setApiKey = (key, persist = false) => {
    setApiKeyRaw(key);
    if (persist && key) localStorage.setItem("anthropic_key", key);
    else localStorage.removeItem("anthropic_key");
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        if (view.type === "detail")       setView({ type: "list" });
        else if (view.type === "list")    setView({ type: "home" });
        else if (view.type === "blog-post")        setView({ type: "blog" });
        else if (view.type === "blog-list")        setView({ type: "blog" });
        else if (view.type === "blog-editor")      setView({ type: "blog" });
        else if (view.type === "reference-detail") setView({ type: "references" });
        else if (view.type === "stats")            setView({ type: "home" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [view]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INDEX.filter((s) => {
      if (cat !== "all" && s.category !== cat) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        (s.description || "").toLowerCase().includes(q) ||
        (s.tagline || "").toLowerCase().includes(q) ||
        (s.body || "").toLowerCase().includes(q)
      );
    });
  }, [query, cat]);

  const counts = useMemo(() => {
    const out = { all: INDEX.length };
    for (const k of Object.keys(CATEGORIES)) out[k] = 0;
    for (const s of INDEX) out[s.category] = (out[s.category] || 0) + 1;
    return out;
  }, []);

  const setSkillForm = (name, vals) => {
    setFormState((prev) => ({
      ...prev,
      [name]: {
        ...(prev[name] || defaultsFor(INDEX.find((s) => s.name === name))),
        ...vals,
      },
    }));
  };

  const setSkillMod = (name, groupId, modId) => {
    setModifierState((prev) => ({
      ...prev,
      [name]: {
        ...(prev[name] || DEFAULT_MODS),
        [groupId]: prev[name]?.[groupId] === modId ? null : modId,
      },
    }));
  };

  // Blog helpers
  const handleBlogSave = useCallback((post, deleteId) => {
    setLocalPosts((prev) => {
      let next;
      if (deleteId) {
        next = prev.filter((p) => p.id !== deleteId);
      } else if (prev.find((p) => p.id === post.id)) {
        next = prev.map((p) => (p.id === post.id ? post : p));
      } else {
        next = [post, ...prev];
      }
      saveBlogPosts(next);
      return next;
    });
    setView({ type: "blog" });
  }, []);

  const goHome    = () => setView({ type: "home" });
  const goBrowse  = () => setView({ type: "list" });
  const goBlog    = () => setView({ type: "blog" });
  const goRefs    = () => setView({ type: "references" });
  const goStats   = () => setView({ type: "stats" });

  return (
    <>
      <Navbar
        onHome={goHome}
        onBrowse={goBrowse}
        onBlog={goBlog}
        onRefs={goRefs}
        onStats={goStats}
        currentView={view.type}
      />

      {/* ── Skills views ── */}
      {view.type === "home" && (
        <LandingPage
          onBrowse={goBrowse}
          onStats={goStats}
          onSkill={(s) => setView({ type: "detail", name: s.name, tab: "overview" })}
        />
      )}

      {view.type === "list" && (
        <div className="archive">
          <ListView
            query={query}
            setQuery={setQuery}
            cat={cat}
            setCat={setCat}
            counts={counts}
            skills={filtered}
            onOpen={(s) => setView({ type: "detail", name: s.name, tab: "overview" })}
          />
        </div>
      )}

      {view.type === "detail" && (
        <div className="archive">
          <DetailView
            skill={INDEX.find((s) => s.name === view.name)}
            tab={view.tab}
            setTab={(t) => setView((v) => ({ ...v, tab: t }))}
            onBack={() => setView({ type: "list" })}
            onSkill={(s) => setView({ type: "detail", name: s.name, tab: "overview" })}
            form={formState[view.name] || defaultsFor(INDEX.find((s) => s.name === view.name))}
            setForm={(vals) => setSkillForm(view.name, vals)}
            mods={modifierState[view.name] || DEFAULT_MODS}
            setMod={(groupId, modId) => setSkillMod(view.name, groupId, modId)}
            apiKey={apiKey}
            setApiKey={setApiKey}
          />
        </div>
      )}

      {/* ── Stats view ── */}
      {view.type === "stats" && (
        <StatsPage
          onSkill={(name) => setView({ type: "detail", name, tab: "overview" })}
        />
      )}

      {/* ── References views ── */}
      {view.type === "references" && (
        <SkillReferences
          onView={(refData) => setView({ type: "reference-detail", refData })}
        />
      )}

      {view.type === "reference-detail" && (
        <ReferenceDetail
          refData={view.refData}
          onBack={() => setView({ type: "references" })}
          onSkill={(skill) => setView({ type: "detail", name: skill.name, tab: "overview" })}
        />
      )}

      {/* ── Blog views ── */}
      {view.type === "blog" && (
        <BlogHome
          onPost={(slug) => setView({ type: "blog-post", slug })}
          onList={(opts) => setView({ type: "blog-list", ...opts })}
          onEdit={() => setView({ type: "blog-editor", slug: null })}
        />
      )}

      {view.type === "blog-list" && (
        <BlogList
          initialQ={view.q || ""}
          initialCat={view.cat || "all"}
          extraPosts={localPosts}
          onPost={(slug) => setView({ type: "blog-post", slug })}
          onBack={goBlog}
        />
      )}

      {view.type === "blog-post" && (
        <BlogPost
          slug={view.slug}
          extraPosts={localPosts}
          onPost={(slug) => setView({ type: "blog-post", slug })}
          onTag={(tag) => setView({ type: "blog-list", cat: "all", q: tag })}
          onBack={goBlog}
          onEdit={(slug) => setView({ type: "blog-editor", slug })}
        />
      )}

      {view.type === "blog-editor" && (
        <BlogEditor
          existingPost={view.slug ? localPosts.find((p) => p.slug === view.slug) : null}
          onSave={handleBlogSave}
          onBack={goBlog}
        />
      )}
    </>
  );
}
