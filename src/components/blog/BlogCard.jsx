"use client";
import { motion } from "framer-motion";
import { useTilt } from "../../hooks/useTilt.js";
import { useApp } from "../../lib/useApp.js";
import { BLOG_CATEGORIES, BLOG_AUTHORS } from "../../data/blog.js";

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export default function BlogCard({ post, onClick, index = 0 }) {
  const { t } = useApp();
  const { rotateX, rotateY, onMouseMove, onMouseLeave } = useTilt(6);
  const cat = BLOG_CATEGORIES[post.category];
  const author = BLOG_AUTHORS[post.author];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.06, 0.5), ease: [0.22, 1, 0.36, 1] }}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >
      <button className="blog-card" onClick={onClick}>
        <div
          className="blog-card-cover"
          style={{ background: cat?.gradient || "linear-gradient(135deg,#1e1b4b,#0f172a)" }}
        >
          <span className="blog-card-cat-badge">{cat?.label || post.category}</span>
        </div>
        <div className="blog-card-body">
          <h3 className="blog-card-title">{post.title}</h3>
          <p className="blog-card-excerpt">{post.excerpt}</p>
          <div className="blog-card-foot">
            <div className="blog-card-author-row">
              <div
                className="blog-author-avatar"
                style={{ background: author?.color || "#14b8a6" }}
              >
                {author?.initials || "?"}
              </div>
              <span>{author?.name}</span>
            </div>
            <span>{post.readingTime} min · {formatDate(post.publishedAt)}</span>
          </div>
        </div>
      </button>
    </motion.div>
  );
}
