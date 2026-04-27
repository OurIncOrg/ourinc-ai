"use client";
import { useState, useEffect } from "react";
import { MessageCircle, ChevronDown, Check, Send } from "lucide-react";
import { useApp } from "../../src/lib/useApp.js";

const API_BASE = "http://localhost:3001";

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(h / 24);
  if (d > 0) return `${d}d`;
  if (h > 0) return `${h}h`;
  return "now";
}

function AnswerItem({ answer, isOwner, onAccept, t, isRTL }) {
  return (
    <div className={`qa-answer ${answer.accepted ? "is-accepted" : ""}`} dir={isRTL ? "rtl" : "ltr"}>
      {answer.accepted && (
        <div className="qa-accepted-badge">
          <Check size={11} strokeWidth={2.5} /> {t("community.accepted")}
        </div>
      )}
      <p className="qa-answer-body">{answer.body}</p>
      <div className="qa-answer-meta">
        <span>{t("community.answered_by")} <strong>{answer.author_name}</strong></span>
        <span>{timeAgo(answer.created_at)}</span>
        {isOwner && !answer.accepted && (
          <button className="qa-accept-btn" onClick={() => onAccept(answer.id)}>
            <Check size={11} strokeWidth={2} /> {t("community.accept")}
          </button>
        )}
      </div>
    </div>
  );
}

function QuestionCard({ q, t, lang, isRTL, token, userId }) {
  const [expanded, setExpanded]     = useState(false);
  const [answers, setAnswers]       = useState(null);
  const [answerBody, setAnswerBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadAnswers = async () => {
    if (answers !== null) return;
    const res = await fetch(`${API_BASE}/api/community/questions/${q.id}`);
    const data = await res.json();
    setAnswers(data.answers || []);
  };

  const toggle = () => { setExpanded(e => !e); if (!expanded) loadAnswers(); };

  const submitAnswer = async () => {
    if (!answerBody.trim() || submitting) return;
    setSubmitting(true);
    const res = await fetch(`${API_BASE}/api/community/questions/${q.id}/answers`, {
      method: "POST",
      headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ body: answerBody.trim(), lang }),
    });
    if (res.ok) {
      const data = await res.json();
      setAnswers(prev => [...(prev || []), { id: data.id, body: answerBody.trim(), author_name: "You", created_at: new Date().toISOString(), accepted: 0, votes: 0 }]);
      setAnswerBody("");
    }
    setSubmitting(false);
  };

  const acceptAnswer = async (answerId) => {
    await fetch(`${API_BASE}/api/community/answers/${answerId}/accept`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    setAnswers(prev => prev.map(a => ({ ...a, accepted: a.id === answerId ? 1 : 0 })));
  };

  return (
    <div className="qa-card" dir={isRTL ? "rtl" : "ltr"}>
      <div className="qa-card-head" onClick={toggle} style={{ cursor: "pointer" }}>
        <div className="qa-card-top">
          {q.skill_name && <span className="qa-skill-tag">{q.skill_name}</span>}
          <div className="qa-votes-answers">
            <span className="qa-count">
              <MessageCircle size={11} strokeWidth={1.5} />
              {t("community.answers").replace("{n}", q.answer_count || 0)}
            </span>
          </div>
        </div>
        <p className="qa-question-body">{q.body}</p>
        <div className="qa-card-meta">
          <span>{t("community.asked_by")} <strong>{q.author_name}</strong></span>
          <span>{timeAgo(q.created_at)}</span>
          <ChevronDown size={13} strokeWidth={2} className={`qa-chevron ${expanded ? "is-open" : ""}`} />
        </div>
      </div>

      {expanded && (
        <div className="qa-expanded">
          {answers === null ? (
            <div className="qa-loading"><span className="run-spinner" /></div>
          ) : answers.length === 0 ? (
            <p className="qa-no-answers">{t("community.no_questions")}</p>
          ) : (
            answers.map(a => (
              <AnswerItem key={a.id} answer={a} isOwner={userId === q.user_id} onAccept={acceptAnswer} t={t} isRTL={isRTL} />
            ))
          )}

          {token ? (
            <div className="qa-answer-form">
              <textarea
                className="ff-input qa-answer-input"
                placeholder={t("community.answer_placeholder")}
                value={answerBody}
                onChange={e => setAnswerBody(e.target.value)}
                rows={3}
                dir={isRTL ? "rtl" : "ltr"}
              />
              <button className="qa-submit-btn" onClick={submitAnswer} disabled={!answerBody.trim() || submitting}>
                {submitting ? <span className="run-spinner" /> : <Send size={13} strokeWidth={2} />}
                {t("community.submit_answer")}
              </button>
            </div>
          ) : (
            <p className="qa-login-note">{t("community.login_to_ask")}</p>
          )}
        </div>
      )}
    </div>
  );
}

export default function CommunityClient() {
  const { t, lang, isRTL, user, token } = useApp();
  const [questions, setQuestions]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [askBody, setAskBody]       = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showAsk, setShowAsk]       = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/api/community/questions?lang=${lang}&limit=30`)
      .then(r => r.json())
      .then(d => { setQuestions(d.questions || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [lang]);

  const submitQuestion = async () => {
    if (!askBody.trim() || submitting) return;
    setSubmitting(true);
    const res = await fetch(`${API_BASE}/api/community/questions`, {
      method: "POST",
      headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ body: askBody.trim(), lang }),
    });
    if (res.ok) {
      const data = await res.json();
      setQuestions(prev => [{
        id: data.id, body: askBody.trim(), author_name: user.name,
        created_at: new Date().toISOString(), answer_count: 0, skill_name: null,
      }, ...prev]);
      setAskBody(""); setShowAsk(false);
    }
    setSubmitting(false);
  };

  return (
    <div className="community-page" dir={isRTL ? "rtl" : "ltr"}>
      <div className="community-header">
        <div>
          <h1 className="community-h1">{t("community.title")}</h1>
          <p className="community-sub">{t("community.sub")}</p>
        </div>
        {token && (
          <button className="btn-primary community-ask-btn" onClick={() => setShowAsk(s => !s)}>
            {t("community.ask")}
          </button>
        )}
      </div>

      {showAsk && token && (
        <div className="community-ask-form" dir={isRTL ? "rtl" : "ltr"}>
          <textarea
            className="ff-input qa-ask-input"
            placeholder={t("community.ask_placeholder")}
            value={askBody}
            onChange={e => setAskBody(e.target.value)}
            rows={4}
            dir={isRTL ? "rtl" : "ltr"}
            autoFocus
          />
          <div className="qa-ask-actions">
            <button className="btn-out" onClick={() => setShowAsk(false)}>Cancel</button>
            <button className="btn-primary" onClick={submitQuestion} disabled={!askBody.trim() || submitting}>
              {submitting ? <span className="run-spinner" /> : null}
              {t("community.submit_question")}
            </button>
          </div>
        </div>
      )}

      {!token && (
        <div className="community-login-prompt">
          <MessageCircle size={16} strokeWidth={1.5} />
          <span>{t("community.login_to_ask")}</span>
        </div>
      )}

      {loading ? (
        <div className="news-loading"><span className="run-spinner" /></div>
      ) : questions.length === 0 ? (
        <p className="news-empty">{t("community.no_questions")}</p>
      ) : (
        <div className="community-questions">
          {questions.map(q => (
            <QuestionCard key={q.id} q={q} t={t} lang={lang} isRTL={isRTL} token={token} userId={user?.id} />
          ))}
        </div>
      )}
    </div>
  );
}
