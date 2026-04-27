import { INDEX } from "../src/lib/helpers.js";
import { BLOG_POSTS } from "../src/data/blog.js";

const BASE = "https://skills.ourinc.com";

function toSlug(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default function sitemap() {
  const staticPages = [
    { url: BASE,               lastModified: new Date(), changeFrequency: "weekly",  priority: 1.0 },
    { url: `${BASE}/skills`,   lastModified: new Date(), changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE}/about`,    lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/blog`,     lastModified: new Date(), changeFrequency: "weekly",  priority: 0.8 },
    { url: `${BASE}/analytics`,lastModified: new Date(), changeFrequency: "daily",   priority: 0.5 },
    { url: `${BASE}/references`,lastModified: new Date(), changeFrequency: "weekly", priority: 0.6 },
  ];

  const skillPages = INDEX.map((s) => ({
    url: `${BASE}/skills/${toSlug(s.category)}/${toSlug(s.name)}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const blogPages = BLOG_POSTS.map((p) => ({
    url: `${BASE}/blog/${p.slug}`,
    lastModified: new Date(p.date || Date.now()),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticPages, ...skillPages, ...blogPages];
}
