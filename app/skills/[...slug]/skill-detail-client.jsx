"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import DetailView from "../../../src/components/DetailView.jsx";
import { defaultsFor } from "../../../src/lib/helpers.js";
import { DEFAULT_MODS } from "../../../src/data/modifiers.js";
import { segmentsToSkill } from "../../../src/lib/slugs.js";

export default function SkillDetailClient({ slug }) {
  const router = useRouter();
  const skill = segmentsToSkill(slug);

  const [tab, setTab]     = useState("overview");
  const [form, setFormRaw]= useState(() => defaultsFor(skill));
  const [mods, setModsRaw]= useState(DEFAULT_MODS);
  const [apiKey, setApiKeyRaw] = useState(() =>
    typeof window !== "undefined" ? localStorage.getItem("anthropic_key") || "" : ""
  );

  if (!skill) {
    return (
      <div className="archive" style={{ padding: "80px 40px", textAlign: "center" }}>
        <h1 style={{ fontSize: 24, marginBottom: 12 }}>Skill not found</h1>
        <button className="btn-out" onClick={() => router.push("/skills")}>
          ← Back to archive
        </button>
      </div>
    );
  }

  const setForm = (vals) => setFormRaw((prev) => ({ ...prev, ...vals }));
  const setMod  = (groupId, modId) =>
    setModsRaw((prev) => ({
      ...prev,
      [groupId]: prev[groupId] === modId ? null : modId,
    }));
  const setApiKey = (key, persist = false) => {
    setApiKeyRaw(key);
    if (typeof window !== "undefined") {
      if (persist && key) localStorage.setItem("anthropic_key", key);
      else localStorage.removeItem("anthropic_key");
    }
  };

  return (
    <div className="archive">
      <DetailView
        skill={skill}
        tab={tab}
        setTab={setTab}
        onBack={() => router.push("/skills")}
        form={form}
        setForm={setForm}
        mods={mods}
        setMod={setMod}
        apiKey={apiKey}
        setApiKey={setApiKey}
      />
    </div>
  );
}
