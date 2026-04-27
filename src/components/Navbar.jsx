"use client";
import { useState } from "react";
import { Github, Sun, Moon, LogOut } from "lucide-react";
import { TOTAL_SKILLS } from "../lib/helpers.js";
import { useApp } from "../lib/useApp.js";
import { LANGS } from "../lib/i18n.js";
import AuthModal from "./AuthModal.jsx";

export default function Navbar({ onHome, onAbout, onBrowse, onBlog, onRefs, onStats, onNews, onLearn, onCommunity, currentView }) {
  const { lang, setLang, theme, toggleTheme, t, user, logout } = useApp();
  const [showAuth, setShowAuth] = useState(false);
  const isBlog = currentView.startsWith("blog");

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner">
          <button className="navbar-logo" onClick={onHome}>
            <span className="navbar-logo-icon">✦</span>
            <span>OurInc Skills</span>
          </button>

          <ul className="navbar-links">
            <li>
              <button
                className={`navbar-link ${currentView === "list" || currentView === "detail" ? "is-active" : ""}`}
                onClick={onBrowse}
              >
                {t("nav.skills")}
              </button>
            </li>
            <li>
              <button
                className={`navbar-link ${currentView === "news" ? "is-active" : ""}`}
                onClick={onNews}
              >
                {t("nav.news")}
              </button>
            </li>
            <li>
              <button
                className={`navbar-link ${currentView === "learn" ? "is-active" : ""}`}
                onClick={onLearn}
              >
                {t("nav.learn")}
              </button>
            </li>
            <li>
              <button
                className={`navbar-link ${currentView === "community" ? "is-active" : ""}`}
                onClick={onCommunity}
              >
                {t("nav.community")}
              </button>
            </li>
            <li>
              <button
                className={`navbar-link ${isBlog ? "is-active" : ""}`}
                onClick={onBlog}
              >
                {t("nav.blog")}
              </button>
            </li>
            <li>
              <button
                className={`navbar-link ${currentView === "references" ? "is-active" : ""}`}
                onClick={onRefs}
              >
                {t("refs.nav")}
              </button>
            </li>
            <li>
              <button
                className={`navbar-link ${currentView === "stats" ? "is-active" : ""}`}
                onClick={onStats}
              >
                {t("nav.stats")}
              </button>
            </li>
            <li>
              <button
                className={`navbar-link ${currentView === "about" ? "is-active" : ""}`}
                onClick={onAbout || onHome}
              >
                {t("nav.about")}
              </button>
            </li>
          </ul>

          <div className="navbar-actions">
            {/* Language switcher */}
            <div className="navbar-lang">
              {Object.keys(LANGS).map((l) => (
                <button
                  key={l}
                  className={`navbar-lang-btn ${lang === l ? "is-active" : ""}`}
                  onClick={() => setLang(l)}
                  aria-label={LANGS[l].name}
                >
                  {LANGS[l].label}
                </button>
              ))}
            </div>

            {/* Theme toggle */}
            <button
              className="navbar-theme-btn"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun size={15} strokeWidth={1.5} /> : <Moon size={15} strokeWidth={1.5} />}
            </button>

            {/* Auth */}
            {user ? (
              <div className="navbar-user">
                <div className="navbar-avatar" title={user.email}>
                  {user.name.slice(0, 2).toUpperCase()}
                </div>
                <button
                  className="navbar-theme-btn"
                  onClick={logout}
                  title={t("nav.logout")}
                  aria-label={t("nav.logout")}
                >
                  <LogOut size={15} strokeWidth={1.5} />
                </button>
              </div>
            ) : (
              <button className="btn-ghost navbar-login-btn" onClick={() => setShowAuth(true)}>
                {t("nav.login")}
              </button>
            )}

            <a
              href="https://github.com/ourinc/ai-skills"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost navbar-github"
            >
              <Github size={15} strokeWidth={1.5} />
              {t("nav.github")}
            </a>
            <button className="btn-primary" onClick={onBrowse}>
              {t("nav.browse", { n: TOTAL_SKILLS })}
            </button>
          </div>
        </div>
      </nav>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </>
  );
}
