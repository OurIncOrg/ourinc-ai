"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Mail, Lock, User, ArrowRight, Loader } from "lucide-react";
import { useApp } from "../lib/useApp.js";
import { api } from "../lib/api.js";

const OVERLAY = { hidden: { opacity: 0 }, visible: { opacity: 1 } };
const PANEL    = {
  hidden:  { opacity: 0, y: 24, scale: 0.97 },
  visible: { opacity: 1, y: 0,  scale: 1    },
  exit:    { opacity: 0, y: -16, scale: 0.97 },
};

export default function AuthModal({ onClose }) {
  const { t, login } = useApp();
  const [screen, setScreen] = useState("login"); // login | register | verify
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [devCode, setDevCode] = useState("");

  // Form fields
  const [name,     setName]     = useState("");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [code,     setCode]     = useState("");

  const clearError = () => { setError(""); setSuccess(""); };

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    clearError();

    try {
      if (screen === "login") {
        const { token, user } = await api.auth.login({ email, password });
        login(token, user);
        onClose();

      } else if (screen === "register") {
        const data = await api.auth.register({ email, name, password });
        setDevCode(data.devCode || "");
        setScreen("verify");

      } else if (screen === "verify") {
        const { token, user } = await api.auth.verify({ email, code });
        setSuccess(t("auth.success_verify"));
        setTimeout(() => { login(token, user); onClose(); }, 800);
      }
    } catch (err) {
      if (err.needsVerification) {
        setEmail(err.email || email);
        setScreen("verify");
      } else {
        setError(err.message || "Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setLoading(true);
    clearError();
    try {
      const data = await api.auth.resend({ email });
      setDevCode(data.devCode || "");
      setSuccess(t("auth.resent"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const titles = {
    login:    t("auth.login_title"),
    register: t("auth.register_title"),
    verify:   t("auth.verify_title"),
  };
  const subs = {
    login:    t("auth.login_sub"),
    register: t("auth.register_sub"),
    verify:   t("auth.verify_sub", { email }),
  };

  return (
    <AnimatePresence>
      <motion.div
        className="auth-overlay"
        variants={OVERLAY}
        initial="hidden"
        animate="visible"
        exit="hidden"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          className="auth-panel"
          variants={PANEL}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Header */}
          <div className="auth-header">
            <div>
              <h2 className="auth-title">{titles[screen]}</h2>
              <p className="auth-sub">{subs[screen]}</p>
            </div>
            <button className="auth-close" onClick={onClose} aria-label="Close">
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>

          {/* Dev hint */}
          {devCode && (
            <div className="auth-dev-hint">
              {t("auth.dev_hint", { code: devCode })}
            </div>
          )}

          {/* Form */}
          <form className="auth-form" onSubmit={handleSubmit}>
            <AnimatePresence mode="wait">
              <motion.div
                key={screen}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.18 }}
              >
                {screen === "register" && (
                  <div className="auth-field">
                    <label>{t("auth.name")}</label>
                    <div className="auth-input-wrap">
                      <User size={14} className="auth-input-icon" />
                      <input
                        type="text"
                        placeholder={t("auth.name_ph")}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        autoFocus
                      />
                    </div>
                  </div>
                )}

                {screen !== "verify" && (
                  <div className="auth-field">
                    <label>{t("auth.email")}</label>
                    <div className="auth-input-wrap">
                      <Mail size={14} className="auth-input-icon" />
                      <input
                        type="email"
                        placeholder={t("auth.email_ph")}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        autoFocus={screen === "login"}
                      />
                    </div>
                  </div>
                )}

                {screen !== "verify" && (
                  <div className="auth-field">
                    <label>{t("auth.password")}</label>
                    <div className="auth-input-wrap">
                      <Lock size={14} className="auth-input-icon" />
                      <input
                        type="password"
                        placeholder={t("auth.password_ph")}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                )}

                {screen === "verify" && (
                  <div className="auth-field">
                    <label>{t("auth.code")}</label>
                    <div className="auth-input-wrap">
                      <input
                        className="auth-code-input"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]{6}"
                        maxLength={6}
                        placeholder={t("auth.code_ph")}
                        value={code}
                        onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                        required
                        autoFocus
                      />
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {error && <p className="auth-error">{error}</p>}
            {success && <p className="auth-success">{success}</p>}

            <button
              type="submit"
              className="btn-primary auth-submit"
              disabled={loading}
            >
              {loading
                ? <Loader size={14} className="auth-spinner" />
                : <ArrowRight size={14} />}
              {screen === "login"    && t("auth.submit_login")}
              {screen === "register" && t("auth.submit_register")}
              {screen === "verify"   && t("auth.submit_verify")}
            </button>
          </form>

          {/* Footer links */}
          <div className="auth-footer">
            {screen === "login" && (
              <>
                <span>{t("auth.no_account")}</span>
                <button className="auth-link" onClick={() => { clearError(); setScreen("register"); }}>
                  {t("auth.register_link")}
                </button>
              </>
            )}
            {screen === "register" && (
              <>
                <span>{t("auth.have_account")}</span>
                <button className="auth-link" onClick={() => { clearError(); setScreen("login"); }}>
                  {t("auth.login_link")}
                </button>
              </>
            )}
            {screen === "verify" && (
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                <button className="auth-link" onClick={handleResend} disabled={loading}>
                  {t("auth.resend")}
                </button>
                <button className="auth-link" onClick={() => { clearError(); setScreen("register"); }}>
                  {t("auth.wrong_email")}
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
