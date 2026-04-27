"use client";
import React, { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft, ArrowRight, Copy, Check, Download, BookOpen, ListChecks,
  Play, Lightbulb, FileText, Sparkles, ChevronRight, X, Eye, TrendingUp,
  MessageCircle, Send,
} from "lucide-react";
import { CATEGORIES, buildSkillMd, downloadText, composePrompt } from "../lib/helpers.js";
import { getRelated } from "../lib/related.js";
import { getMatched } from "../lib/matched.js";
import { renderMd } from "../lib/markdown.jsx";
import FormField from "./FormField.jsx";
import { MODIFIERS, MODIFIER_GROUPS } from "../data/modifiers.js";
import { useApp } from "../lib/useApp.js";
import { StarRating } from "./StarRating.jsx";

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
const RUN_MODEL = "claude-haiku-4-5-20251001";

async function streamPrompt(prompt, apiKey, onChunk, onDone, onError) {
  let res;
  try {
    res = await fetch(ANTHROPIC_URL, {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: RUN_MODEL,
        max_tokens: 4096,
        stream: true,
        messages: [{ role: "user", content: prompt }],
      }),
    });
  } catch (e) {
    onError("Network error — " + e.message);
    return;
  }
  if (!res.ok) {
    try { const j = await res.json(); onError(j.error?.message || `HTTP ${res.status}`); }
    catch  { onError(`HTTP ${res.status}`); }
    return;
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop();
      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        const payload = line.slice(6).trim();
        if (payload === "[DONE]") continue;
        try {
          const ev = JSON.parse(payload);
          if (ev.type === "content_block_delta" && ev.delta?.type === "text_delta") {
            onChunk(ev.delta.text);
          }
        } catch {}
      }
    }
    onDone();
  } catch (e) {
    onError("Stream error — " + e.message);
  }
}

function fmtN(n) {
  if (!n) return "0";
  if (n >= 1000) return (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k";
  return String(n);
}

const METRIC_CFG = [
  { id: "views",     icon: Eye,      color: "#14b8a6", label: "Views" },
  { id: "copies",    icon: Copy,     color: "#8b5cf6", label: "Copies" },
  { id: "runs",      icon: Play,     color: "#f59e0b", label: "AI Runs" },
  { id: "downloads", icon: Download, color: "#3b82f6", label: "Downloads" },
];

function SkillStatsPanel({ skillName }) {
  const { skillStats } = useApp();
  const s = skillStats[skillName] || { views: 0, copies: 0, runs: 0, downloads: 0 };

  // Rank among all tracked skills for each metric
  const ranks = useMemo(() => {
    const out = {};
    for (const m of METRIC_CFG) {
      const sorted = Object.entries(skillStats)
        .filter(([, st]) => (st[m.id] || 0) > 0)
        .sort(([, a], [, b]) => (b[m.id] || 0) - (a[m.id] || 0));
      const idx = sorted.findIndex(([name]) => name === skillName);
      out[m.id] = idx >= 0 ? idx + 1 : null;
    }
    return out;
  }, [skillStats, skillName]);

  // Total engagement and engagement mix percentages
  const total = s.views + s.copies + s.runs + s.downloads;
  const pct = (n) => total > 0 ? Math.round((n / total) * 100) : 0;

  const hasAny = total > 0;

  return (
    <div className="dt-stats-panel">
      <div className="dt-stats-header">
        <span className="dt-stats-eyebrow">
          <TrendingUp size={11} strokeWidth={1.5} />
          Skill Analytics
        </span>
        {hasAny && (
          <span className="dt-stats-total">
            {fmtN(total)} total interactions
          </span>
        )}
      </div>

      <div className="dt-stats-tiles">
        {METRIC_CFG.map((m, i) => {
          const val = s[m.id] || 0;
          const rank = ranks[m.id];
          const share = pct(val);
          return (
            <motion.div
              key={m.id}
              className="dt-stats-tile"
              style={{ "--metric-color": m.color }}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Rank badge */}
              {rank && (
                <span className="dt-stats-tile-rank">#{rank}</span>
              )}

              {/* Icon */}
              <div className="dt-stats-tile-icon">
                <m.icon size={16} strokeWidth={1.5} />
              </div>

              {/* Value */}
              <span className="dt-stats-tile-val">{fmtN(val)}</span>

              {/* Label */}
              <span className="dt-stats-tile-lbl">{m.label}</span>

              {/* Engagement share bar */}
              {hasAny && (
                <div className="dt-stats-tile-bar-wrap">
                  <motion.div
                    className="dt-stats-tile-bar"
                    initial={{ width: 0 }}
                    animate={{ width: `${share}%` }}
                    transition={{ duration: 0.7, delay: i * 0.07 + 0.3, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              )}

              {/* Share label */}
              {hasAny && val > 0 && (
                <span className="dt-stats-tile-share">{share}% of interactions</span>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export default function DetailView({ skill, tab, setTab, onBack, onSkill, form, setForm, mods, setMod, apiKey, setApiKey }) {
  const { t, isRTL, logEvent } = useApp();
  const [copiedQuick, setCopiedQuick] = useState(false);
  const c = CATEGORIES[skill.category];

  // Log view when skill changes
  useEffect(() => { logEvent(skill.name, "view"); }, [skill.name]);

  const quickPrompt = `Use the ${skill.name} skill: [describe your specific task here].`;

  const copyQuick = () => {
    navigator.clipboard?.writeText(quickPrompt).then(() => {
      logEvent(skill.name, "copy");
      setCopiedQuick(true);
      setTimeout(() => setCopiedQuick(false), 1800);
    });
  };

  const downloadSkill = () => {
    logEvent(skill.name, "download");
    downloadText(`${skill.name}.SKILL.md`, buildSkillMd(skill), "text/markdown");
  };

  const tabs = [
    { id: "overview", label: t("detail.tab_overview"), icon: BookOpen },
    { id: "io",       label: t("detail.tab_io"),       icon: ListChecks },
    { id: "tryit",    label: t("detail.tab_tryit"),    icon: Play },
    { id: "examples", label: t("detail.tab_examples"), icon: Lightbulb },
    { id: "skillmd",  label: t("detail.tab_skillmd"),  icon: FileText },
    { id: "qa",       label: t("community.title") || "Q&A", icon: MessageCircle },
  ];

  const BackIcon = isRTL ? ArrowRight : ArrowLeft;

  return (
    <div className="detail" style={{ "--cat-accent": c?.accent || "#8b1e1e" }}>
      <div className="dt-bar">
        <button className="btn-back" onClick={onBack}>
          <BackIcon size={14} strokeWidth={1.5} /> {t("detail.back")}
        </button>
        <div className="dt-bar-actions">
          <button className="btn-out" onClick={copyQuick}>
            {copiedQuick ? (
              <><Check size={14} strokeWidth={2} /> {t("detail.copied")}</>
            ) : (
              <><Copy size={14} strokeWidth={1.5} /> {t("detail.quick_prompt")}</>
            )}
          </button>
          <button className="btn-out" onClick={downloadSkill}>
            <Download size={14} strokeWidth={1.5} /> {t("detail.download")}
          </button>
        </div>
      </div>

      <header className="dt-hero">
        <div className="dt-eyebrow">
          <span className="cat-pip" />
          <span>{t(`categories.${skill.category}`) || c?.label || skill.category}</span>
          <span className="hdr-dot">·</span>
          <span className="mono dt-path">/mnt/skills/{skill.path.replace(/^\.\//, "")}</span>
        </div>
        <h1 className="dt-title">{skill.name}</h1>
        <p className="dt-tagline">{skill.tagline}</p>
        <div className="dt-rating">
          <StarRating skillName={skill.name} size={20} />
        </div>
      </header>

      <SkillStatsPanel skillName={skill.name} />

      <nav className="dt-tabs">
        {tabs.map((t) => {
          const I = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`dt-tab ${tab === t.id ? "is-active" : ""}`}
            >
              <I size={14} strokeWidth={1.5} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>

      <main className="dt-body">
        {tab === "overview" && <OverviewTab skill={skill} />}
        {tab === "io"       && <IOTab skill={skill} />}
        {tab === "tryit"    && <TryItTab skill={skill} form={form} setForm={setForm} mods={mods} setMod={setMod} apiKey={apiKey} setApiKey={setApiKey} />}
        {tab === "examples" && <ExamplesTab skill={skill} />}
        {tab === "skillmd"  && <SkillMdTab skill={skill} />}
        {tab === "qa"       && <SkillQATab skillName={skill.name} />}
      </main>

      <RelatedSkills skill={skill} onSkill={onSkill} />
      <MatchedSkills skill={skill} onSkill={onSkill} />

      <footer className="ftr">
        <div className="hdr-rule" />
        <div className="ftr-row">
          <button onClick={onBack} className="ftr-back">{t("detail.back_footer")}</button>
          <span className="ftr-mark">⁂</span>
          <span>{t("detail.entry")} · {skill.name}</span>
        </div>
      </footer>
    </div>
  );
}

/* ---------- RELATED SKILLS ---------- */

function RelatedSkills({ skill, onSkill }) {
  const related = useMemo(() => getRelated(skill.name), [skill.name]);
  if (related.length < 2) return null;

  return (
    <section className="rel-section">
      <div className="rel-header">
        <span className="rel-eyebrow">Related Skills</span>
      </div>
      <div className="rel-grid">
        {related.map((s) => {
          const c = CATEGORIES[s.category];
          return (
            <button
              key={s.name}
              className="rel-card"
              style={{ "--rel-accent": c?.accent || "#3a3a3a" }}
              onClick={() => onSkill && onSkill(s)}
            >
              <span className="rel-card-pip" />
              <span className="rel-card-name">{s.name}</span>
              <span className="rel-card-tag">{c?.label || s.category}</span>
              <span className="rel-card-desc">{s.tagline}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- MATCHED SKILLS ---------- */

function MatchedSkills({ skill, onSkill }) {
  const matched = useMemo(() => getMatched(skill.name), [skill.name]);
  if (matched.length < 2) return null;

  return (
    <section className="mch-section">
      <div className="mch-header">
        <span className="mch-eyebrow">Often used with</span>
        <span className="mch-sub">Skills that pair well in the same workflow</span>
      </div>
      <div className="mch-grid">
        {matched.map((s) => {
          const c = CATEGORIES[s.category];
          return (
            <button
              key={s.name}
              className="mch-card"
              style={{ "--mch-accent": c?.accent || "#3a3a3a" }}
              onClick={() => onSkill && onSkill(s)}
            >
              <div className="mch-card-top">
                <span className="mch-card-cat"
                  style={{ background: `color-mix(in srgb, var(--mch-accent) 18%, transparent)`, color: `var(--mch-accent)` }}>
                  {c?.label || s.category}
                </span>
              </div>
              <span className="mch-card-name">{s.name}</span>
              <span className="mch-card-desc">{s.tagline}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- TABS ---------- */

function OverviewTab({ skill }) {
  return (
    <div className="tab tab-overview">
      <section className="ov-desc">
        <h2 className="ov-h">Description</h2>
        <p className="ov-p">{skill.description}</p>
      </section>

      <div className="ov-cols">
        {skill.whenToUse.length > 0 && (
          <section className="ov-col">
            <h3 className="ov-sub good">When to use</h3>
            <ul className="ov-list">
              {skill.whenToUse.map((x, i) => (
                <li key={i}>
                  <ChevronRight size={12} strokeWidth={2} /> <span>{x}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        {skill.whenNotToUse.length > 0 && (
          <section className="ov-col">
            <h3 className="ov-sub bad">When not to use</h3>
            <ul className="ov-list ov-list-bad">
              {skill.whenNotToUse.map((x, i) => (
                <li key={i}>
                  <X size={12} strokeWidth={2} /> <span>{x}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

function IOTab({ skill }) {
  return (
    <div className="tab tab-io">
      <div className="io-cols">
        <section>
          <h3 className="io-h">Inputs</h3>
          {skill.inputs.length === 0 ? (
            <p className="io-empty">This skill is conversational — it doesn't take structured inputs.</p>
          ) : (
            <table className="io-table">
              <thead>
                <tr>
                  <th>Field</th><th>Type</th><th>Required</th><th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {skill.inputs.map((inp) => (
                  <tr key={inp.id}>
                    <td className="io-name">{inp.label}</td>
                    <td className="mono">{inp.type}</td>
                    <td>
                      {inp.required
                        ? <span className="io-req">required</span>
                        : <span className="io-opt">optional</span>}
                    </td>
                    <td>
                      {inp.placeholder && <span className="io-hint">{inp.placeholder}</span>}
                      {inp.options && (
                        <span className="io-hint">Options: {inp.options.join(" · ")}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section>
          <h3 className="io-h">Outputs</h3>
          {skill.outputs.length === 0 ? (
            <p className="io-empty">Output varies based on the conversation.</p>
          ) : (
            <ul className="io-out">
              {skill.outputs.map((x, i) => (
                <li key={i}>
                  <ChevronRight size={12} strokeWidth={2} /> <span>{x}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function ModifierStrip({ mods, onToggle }) {
  return (
    <div className="mod-strip">
      {MODIFIER_GROUPS.map((group) => (
        <div key={group.id} className="mod-group">
          <span className="mod-group-label">{group.label}</span>
          <div className="mod-pills">
            {group.modifierIds.map((modId) => {
              const mod = MODIFIERS[modId];
              const isOn = mods[group.id] === modId;
              return (
                <button
                  key={modId}
                  className={`mod-pill ${isOn ? "is-on" : ""}`}
                  onClick={() => onToggle(group.id, modId)}
                >
                  {mod.name}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

const API_BASE = "http://localhost:3001";

function EmailCapture({ skillName, response }) {
  const [email, setEmail]       = useState("");
  const [subscribe, setSubscribe] = useState(true);
  const [status, setStatus]     = useState("idle"); // idle | sending | sent | error

  const handleSend = async () => {
    if (!email.trim() || status === "sending") return;
    setStatus("sending");
    try {
      const res = await fetch(`${API_BASE}/api/newsletter/capture-run`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          skillSlug: skillName,
          resultText: response,
          sendEmail: true,
          subscribe,
          industry: "general",
        }),
      });
      if (!res.ok) throw new Error("Server error");
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  if (status === "sent") {
    return (
      <div className="email-capture is-sent">
        <Check size={13} strokeWidth={2} />
        <span>Sent to your inbox{subscribe ? " · confirmation coming" : ""}</span>
      </div>
    );
  }

  return (
    <div className="email-capture">
      <p className="email-capture-label">Email me this result</p>
      <div className="email-capture-row">
        <input
          type="email"
          className="ff-input email-capture-input"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
        />
        <button
          className="email-capture-btn"
          onClick={handleSend}
          disabled={!email.trim() || status === "sending"}
        >
          {status === "sending" ? <span className="run-spinner" /> : "Send"}
        </button>
      </div>
      <label className="run-persist-label">
        <input type="checkbox" checked={subscribe} onChange={(e) => setSubscribe(e.target.checked)} />
        <span>Also subscribe to weekly MENA workflow newsletter</span>
      </label>
      {status === "error" && <p className="run-error">Failed — try again</p>}
    </div>
  );
}

function RunPanel({ prompt, apiKey, setApiKey, skillName }) {
  const { logEvent } = useApp();
  const [running, setRunning]     = useState(false);
  const [response, setResponse]   = useState("");
  const [runError, setRunError]   = useState(null);
  const [keyDraft, setKeyDraft]   = useState("");
  const [persist, setPersist]     = useState(!!localStorage.getItem("anthropic_key"));
  const [copiedR, setCopiedR]     = useState(false);
  const [runDone, setRunDone]     = useState(false);

  // clear response when skill changes
  React.useEffect(() => { setResponse(""); setRunError(null); setRunDone(false); }, [skillName]);

  const commitKey = () => {
    const k = keyDraft.trim();
    if (!k) return;
    setApiKey(k, persist);
    setKeyDraft("");
  };

  const handleRun = async () => {
    if (!prompt || !apiKey || running) return;
    logEvent(skillName, "run");
    setRunning(true);
    setResponse("");
    setRunError(null);
    setRunDone(false);
    await streamPrompt(
      prompt,
      apiKey,
      (chunk) => setResponse((p) => p + chunk),
      ()      => { setRunning(false); setRunDone(true); },
      (err)   => { setRunError(err); setRunning(false); },
    );
  };

  const copyR = () => {
    navigator.clipboard?.writeText(response).then(() => {
      setCopiedR(true);
      setTimeout(() => setCopiedR(false), 1800);
    });
  };

  return (
    <div className="run-panel">
      <div className="run-panel-head">
        <Play size={12} strokeWidth={1.5} />
        <span>Run with your key</span>
        {apiKey && (
          <button className="run-clear-key" onClick={() => setApiKey("", false)}>
            <X size={10} strokeWidth={2} /> clear
          </button>
        )}
      </div>

      {!apiKey ? (
        <div className="run-key-area">
          <p className="run-key-note">
            Runs directly in your browser — your key is never sent to our servers.
          </p>
          <div className="run-key-row">
            <input
              type="password"
              className="run-key-input ff-input"
              placeholder="sk-ant-api03-…"
              value={keyDraft}
              onChange={(e) => setKeyDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && commitKey()}
            />
            <button className="run-key-btn" onClick={commitKey} disabled={!keyDraft.trim()}>
              Set
            </button>
          </div>
          <label className="run-persist-label">
            <input
              type="checkbox"
              checked={persist}
              onChange={(e) => setPersist(e.target.checked)}
            />
            <span>Save in browser storage</span>
          </label>
        </div>
      ) : (
        <div className="run-actions">
          <button
            className={`run-btn ${running ? "is-running" : ""}`}
            onClick={handleRun}
            disabled={running || !prompt}
          >
            {running
              ? <><span className="run-spinner" /> Running…</>
              : <><Play size={12} strokeWidth={2} /> Run prompt</>
            }
          </button>
          <span className="run-model-label">{RUN_MODEL}</span>
        </div>
      )}

      {runError && <p className="run-error">{runError}</p>}

      {response && (
        <div className="run-response">
          <div className="run-resp-head">
            <span>Response</span>
            <button
              className={`btn-out run-copy-resp ${copiedR ? "is-copied" : ""}`}
              onClick={copyR}
            >
              {copiedR
                ? <><Check size={11} strokeWidth={2} /> Copied</>
                : <><Copy size={11} strokeWidth={1.5} /> Copy</>
              }
            </button>
          </div>
          <pre className="run-resp-body">{response}</pre>
        </div>
      )}

      {runDone && response && (
        <EmailCapture skillName={skillName} response={response} />
      )}
    </div>
  );
}

function TryItTab({ skill, form, setForm, mods, setMod, apiKey, setApiKey }) {
  const { logEvent } = useApp();
  const [copied, setCopied] = useState(false);

  const prompt = useMemo(() => {
    if (!skill.buildPrompt) return "";
    try {
      const base = skill.buildPrompt(form || {});
      const activeMods = MODIFIER_GROUPS
        .map((g) => mods[g.id] ? MODIFIERS[mods[g.id]] : null)
        .filter(Boolean);
      return composePrompt(base, activeMods);
    } catch { return ""; }
  }, [form, skill, mods]);

  const copy = () => {
    navigator.clipboard?.writeText(prompt).then(() => {
      logEvent(skill.name, "copy");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  if (skill.inputs.length === 0) {
    return (
      <div className="tab tab-try">
        <ModifierStrip mods={mods} onToggle={setMod} />
        <div className="try-empty">
          <p>This skill works best in conversation — there's no structured form.</p>
          <p>Open Claude and describe your task naturally. The skill will trigger from the matching keywords.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="tab tab-try">
      <ModifierStrip mods={mods} onToggle={setMod} />
      <div className="try-grid">
        <section className="try-form">
          <h3 className="try-h">Your inputs</h3>
          {skill.inputs.map((inp) => (
            <FormField
              key={inp.id}
              field={inp}
              value={form?.[inp.id]}
              onChange={(v) => setForm({ [inp.id]: v })}
            />
          ))}
        </section>

        <section className="try-out">
          <div className="try-out-head">
            <Sparkles size={14} strokeWidth={1.5} />
            <span>Generated prompt</span>
          </div>
          <p className="try-out-help">
            Copy this prompt into Claude, or run it directly below with your Anthropic API key.
          </p>
          <div className="try-prompt">
            <pre>{prompt || "Fill in the form to generate a prompt."}</pre>
            <button
              className={`btn-out btn-copy ${copied ? "is-copied" : ""}`}
              onClick={copy}
              disabled={!prompt}
            >
              {copied ? (
                <><Check size={14} strokeWidth={2} /> Copied</>
              ) : (
                <><Copy size={14} strokeWidth={1.5} /> Copy</>
              )}
            </button>
          </div>
          <RunPanel
            key={skill.name}
            prompt={prompt}
            apiKey={apiKey}
            setApiKey={setApiKey}
            skillName={skill.name}
          />
        </section>
      </div>
    </div>
  );
}

function ExamplesTab({ skill }) {
  const { logEvent } = useApp();
  const [copiedIdx, setCopiedIdx] = useState(-1);

  if (skill.examples.length === 0) {
    return (
      <div className="tab">
        <p className="io-empty">No examples cataloged for this skill yet.</p>
      </div>
    );
  }

  return (
    <div className="tab tab-examples">
      {skill.examples.map((ex, i) => {
        const copy = () => {
          navigator.clipboard?.writeText(ex.prompt).then(() => {
            logEvent(skill.name, "copy_example");
            setCopiedIdx(i);
            setTimeout(() => setCopiedIdx(-1), 1800);
          });
        };
        return (
          <article className="ex" key={i}>
            <div className="ex-head">
              <h3 className="ex-title">{ex.title}</h3>
              {ex.note && <span className="ex-note">{ex.note}</span>}
            </div>
            <div className="ex-body">
              <pre className="ex-prompt">{ex.prompt}</pre>
              <button
                className={`btn-out btn-copy ${copiedIdx === i ? "is-copied" : ""}`}
                onClick={copy}
              >
                {copiedIdx === i ? (
                  <><Check size={14} strokeWidth={2} /> Copied</>
                ) : (
                  <><Copy size={14} strokeWidth={1.5} /> Copy</>
                )}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function SkillMdTab({ skill }) {
  return (
    <div className="tab tab-md">
      <div className="md-head">
        <span className="mono">SKILL.md</span>
        <span className="md-sep" />
        <span className="md-size mono">{Math.round(skill.body.length / 1024)}K</span>
      </div>
      <article className="md-body">{renderMd(skill.body)}</article>
    </div>
  );
}

function SkillQATab({ skillName }) {
  const { t, lang, isRTL, user, token } = useApp();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [askBody, setAskBody]     = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [expanded, setExpanded]   = useState({});
  const [answers, setAnswers]     = useState({});
  const [answerBody, setAnswerBody] = useState({});

  useEffect(() => {
    fetch(`${API_BASE}/api/community/questions?skill=${encodeURIComponent(skillName)}&limit=20`)
      .then(r => r.json())
      .then(d => { setQuestions(d.questions || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [skillName]);

  const loadAnswers = async (qId) => {
    if (answers[qId]) return;
    const res = await fetch(`${API_BASE}/api/community/questions/${qId}`);
    const data = await res.json();
    setAnswers(prev => ({ ...prev, [qId]: data.answers || [] }));
  };

  const toggleQ = (qId) => {
    setExpanded(prev => { const next = !prev[qId]; if (next) loadAnswers(qId); return { ...prev, [qId]: next }; });
  };

  const submitQuestion = async () => {
    if (!askBody.trim() || submitting) return;
    setSubmitting(true);
    const res = await fetch(`${API_BASE}/api/community/questions`, {
      method: "POST",
      headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ body: askBody.trim(), skill_name: skillName, lang }),
    });
    if (res.ok) {
      const data = await res.json();
      setQuestions(prev => [{ id: data.id, body: askBody.trim(), author_name: user.name, created_at: new Date().toISOString(), answer_count: 0 }, ...prev]);
      setAskBody("");
    }
    setSubmitting(false);
  };

  const submitAnswer = async (qId) => {
    const body = answerBody[qId];
    if (!body?.trim() || submitting) return;
    setSubmitting(true);
    const res = await fetch(`${API_BASE}/api/community/questions/${qId}/answers`, {
      method: "POST",
      headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ body: body.trim(), lang }),
    });
    if (res.ok) {
      const data = await res.json();
      setAnswers(prev => ({ ...prev, [qId]: [...(prev[qId] || []), { id: data.id, body: body.trim(), author_name: user.name, created_at: new Date().toISOString(), accepted: 0 }] }));
      setAnswerBody(prev => ({ ...prev, [qId]: "" }));
      setQuestions(prev => prev.map(q => q.id === qId ? { ...q, answer_count: (q.answer_count || 0) + 1 } : q));
    }
    setSubmitting(false);
  };

  return (
    <div className="tab skill-qa" dir={isRTL ? "rtl" : "ltr"}>
      <div className="skill-qa-head">
        <span className="skill-qa-title">{t("community.title")}</span>
        <span className="skill-qa-count">{t("community.questions").replace("{n}", questions.length)}</span>
      </div>

      {token ? (
        <div className="skill-qa-ask">
          <textarea
            className="ff-input skill-qa-input"
            placeholder={t("community.ask_placeholder")}
            value={askBody}
            onChange={e => setAskBody(e.target.value)}
            rows={2}
            dir={isRTL ? "rtl" : "ltr"}
          />
          <button className="email-capture-btn skill-qa-btn" onClick={submitQuestion} disabled={!askBody.trim() || submitting}>
            {submitting ? <span className="run-spinner" /> : <Send size={12} strokeWidth={2} />}
            {t("community.submit_question")}
          </button>
        </div>
      ) : (
        <p className="skill-qa-login">{t("community.login_to_ask")}</p>
      )}

      {loading ? <div className="qa-loading"><span className="run-spinner" /></div>
        : questions.length === 0 ? <p className="qa-no-answers">{t("community.no_questions")}</p>
        : questions.map(q => (
          <div key={q.id} className="skill-qa-item">
            <div className="skill-qa-q" onClick={() => toggleQ(q.id)}>
              <span className="skill-qa-q-body">{q.body}</span>
              <div className="skill-qa-q-meta">
                <span>{q.author_name}</span>
                <span className="qa-count"><MessageCircle size={10} strokeWidth={1.5} /> {q.answer_count || 0}</span>
                <ChevronRight size={12} strokeWidth={2} className={`skill-qa-chevron ${expanded[q.id] ? "is-open" : ""}`} />
              </div>
            </div>
            {expanded[q.id] && (
              <div className="skill-qa-answers">
                {(answers[q.id] || []).map(a => (
                  <div key={a.id} className={`skill-qa-answer ${a.accepted ? "is-accepted" : ""}`}>
                    {a.accepted && <span className="skill-qa-accepted"><Check size={10} strokeWidth={2.5} /> {t("community.accepted")}</span>}
                    <p>{a.body}</p>
                    <small>{a.author_name}</small>
                  </div>
                ))}
                {token && (
                  <div className="skill-qa-reply">
                    <textarea
                      className="ff-input skill-qa-input"
                      placeholder={t("community.answer_placeholder")}
                      value={answerBody[q.id] || ""}
                      onChange={e => setAnswerBody(prev => ({ ...prev, [q.id]: e.target.value }))}
                      rows={2}
                      dir={isRTL ? "rtl" : "ltr"}
                    />
                    <button className="email-capture-btn" onClick={() => submitAnswer(q.id)} disabled={!answerBody[q.id]?.trim()}>
                      {t("community.submit_answer")}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ))
      }
    </div>
  );
}
