"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import BlogPost from "../../../src/components/blog/BlogPost.jsx";

function loadLocalPosts() {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem("ourinc-blog-posts") || "[]"); } catch { return []; }
}

export default function PostClient({ slug }) {
  const router = useRouter();
  const [localPosts] = useState(loadLocalPosts);
  return (
    <BlogPost
      slug={slug}
      extraPosts={localPosts}
      onPost={(s) => router.push(`/blog/${s}`)}
      onTag={(tag) => router.push(`/blog?q=${tag}`)}
      onBack={() => router.push("/blog")}
      onEdit={(s) => router.push(`/blog/edit/${s}`)}
    />
  );
}
