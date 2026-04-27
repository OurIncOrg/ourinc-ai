"use client";
import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import ListView from "../../src/components/ListView.jsx";
import { INDEX, CATEGORIES, defaultsFor } from "../../src/lib/helpers.js";
import { skillUrl } from "../../src/lib/slugs.js";

export default function SkillsClient() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");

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

  return (
    <div className="archive">
      <ListView
        query={query}
        setQuery={setQuery}
        cat={cat}
        setCat={setCat}
        counts={counts}
        skills={filtered}
        onOpen={(s) => router.push(skillUrl(s))}
      />
    </div>
  );
}
