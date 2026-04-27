"use client";
const BASE = "/api";

async function request(path, opts = {}) {
  const token = localStorage.getItem("ourinc-token");
  const res = await fetch(BASE + path, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...opts,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || "Request failed");
    Object.assign(err, data);
    throw err;
  }
  return data;
}

export const api = {
  auth: {
    register: (body) => request("/auth/register", { method: "POST", body }),
    verify:   (body) => request("/auth/verify",   { method: "POST", body }),
    resend:   (body) => request("/auth/resend",   { method: "POST", body }),
    login:    (body) => request("/auth/login",    { method: "POST", body }),
    me:       ()     => request("/auth/me"),
  },
  ratings: {
    all:    ()             => request("/ratings"),
    my:     ()             => request("/ratings/my"),
    rate:   (skill, r)     => request(`/ratings/${encodeURIComponent(skill)}`, { method: "POST",   body: { rating: r } }),
    remove: (skill)        => request(`/ratings/${encodeURIComponent(skill)}`, { method: "DELETE" }),
  },
  references: {
    list:   (params = {})  => request("/references?" + new URLSearchParams(params)),
    fetch:  (url)          => request("/references/fetch", { method: "POST", body: { url } }),
    create: (body)         => request("/references", { method: "POST", body }),
    remove: (id)           => request(`/references/${id}`, { method: "DELETE" }),
  },
  stats: {
    all:   ()                           => request("/stats"),
    top:   (limit = 10, by = "views")   => request(`/stats/top?limit=${limit}&by=${by}`),
    skill: (name)                       => request(`/stats/${encodeURIComponent(name)}`),
    log:   (skill_name, event_type, session_id) =>
      request("/stats/event", { method: "POST", body: { skill_name, event_type, session_id } }),
  },
};
