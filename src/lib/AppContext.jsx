"use client";
import { createContext, useState, useCallback, useEffect, useRef } from "react";
import { TRANSLATIONS, LANGS } from "./i18n.js";
import { api } from "./api.js";

export const AppCtx = createContext(null);

function getPath(obj, path) {
  return path.split(".").reduce((o, k) => o?.[k], obj);
}

export function AppProvider({ children }) {
  // Always start with SSR-safe defaults so server and client render identically.
  // A single useEffect then syncs the real values from localStorage after mount.
  const [lang, setLangRaw] = useState("en");
  const [theme, setThemeRaw] = useState("dark");

  useEffect(() => {
    const storedLang  = localStorage.getItem("ourinc-lang");
    const storedTheme = localStorage.getItem("ourinc-theme");
    if (storedLang  && storedLang  !== "en")   setLangRaw(storedLang);
    if (storedTheme && storedTheme !== "dark")  setThemeRaw(storedTheme);
  }, []);

  // ── Auth ──────────────────────────────────────────────────
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  // ── Ratings ───────────────────────────────────────────────
  const [ratings, setRatings]     = useState({}); // { skillName: { avg, count } }
  const [myRatings, setMyRatings] = useState({}); // { skillName: 1-5 }

  // ── Skill stats (views / copies / runs / downloads) ───────
  const [skillStats, setSkillStats] = useState({});

  const sessionIdRef = useRef("");
  useEffect(() => {
    let id = sessionStorage.getItem("ourinc-session");
    if (!id) { id = Math.random().toString(36).slice(2); sessionStorage.setItem("ourinc-session", id); }
    sessionIdRef.current = id;
  }, []);

  // Bootstrap auth from stored token
  useEffect(() => {
    const token = localStorage.getItem("ourinc-token");
    if (!token) { setAuthReady(true); return; }
    api.auth.me()
      .then(({ user: u }) => { setUser(u); })
      .catch(() => { localStorage.removeItem("ourinc-token"); })
      .finally(() => setAuthReady(true));
  }, []);

  // Load public ratings on mount
  useEffect(() => {
    api.ratings.all().then(setRatings).catch(() => {});
  }, []);

  // Load skill stats on mount
  useEffect(() => {
    api.stats.all().then(setSkillStats).catch(() => {});
  }, []);

  // Load user's own ratings when logged in
  useEffect(() => {
    if (!user) { setMyRatings({}); return; }
    api.ratings.my().then(setMyRatings).catch(() => {});
  }, [user]);

  const login = useCallback((token, userData) => {
    localStorage.setItem("ourinc-token", token);
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("ourinc-token");
    setUser(null);
    setMyRatings({});
  }, []);

  const logEvent = useCallback((skillName, eventType) => {
    const FIELD = { view: "views", copy: "copies", run: "runs", download: "downloads", copy_example: "copies" };
    const field = FIELD[eventType];
    if (!field) return;
    setSkillStats((prev) => {
      const cur = prev[skillName] || { views: 0, copies: 0, runs: 0, downloads: 0 };
      return { ...prev, [skillName]: { ...cur, [field]: (cur[field] || 0) + 1 } };
    });
    api.stats.log(skillName, eventType, sessionIdRef.current).catch(() => {});
  }, []);

  const rateSkill = useCallback(async (skillName, rating) => {
    try {
      const result = rating === 0
        ? await api.ratings.remove(skillName)
        : await api.ratings.rate(skillName, rating);
      setRatings((prev) => ({ ...prev, [skillName]: { avg: result.avg, count: result.count } }));
      setMyRatings((prev) => ({ ...prev, [skillName]: result.myRating || 0 }));
      return result;
    } catch (err) {
      throw err;
    }
  }, []);

  // ── i18n ─────────────────────────────────────────────────
  const setLang = useCallback((l) => {
    setLangRaw(l);
    localStorage.setItem("ourinc-lang", l);
  }, []);

  const setTheme = useCallback((th) => {
    setThemeRaw(th);
    localStorage.setItem("ourinc-theme", th);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    const dir = LANGS[lang]?.dir || "ltr";
    document.documentElement.setAttribute("dir", dir);
    document.documentElement.setAttribute("lang", lang);
  }, [lang]);

  const t = useCallback(
    (key, vars = {}) => {
      let val = getPath(TRANSLATIONS[lang], key);
      if (val == null && lang !== "en") val = getPath(TRANSLATIONS.en, key);
      if (val == null) return key;
      return Object.entries(vars).reduce(
        (s, [k, v]) => s.replace(`{${k}}`, v),
        String(val)
      );
    },
    [lang]
  );

  const dir = LANGS[lang]?.dir || "ltr";
  const isRTL = dir === "rtl";

  return (
    <AppCtx.Provider value={{
      lang, setLang, theme, toggleTheme, t, dir, isRTL,
      user, login, logout, authReady,
      ratings, myRatings, rateSkill,
      skillStats, logEvent,
    }}>
      {children}
    </AppCtx.Provider>
  );
}
