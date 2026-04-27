"use client";
import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import BlogHome from "../../src/components/blog/BlogHome.jsx";

export default function BlogHomeClient() {
  const router = useRouter();
  return (
    <BlogHome
      onPost={(slug) => router.push(`/blog/${slug}`)}
      onList={(opts) => router.push(`/blog?q=${opts?.q || ""}&cat=${opts?.cat || "all"}`)}
      onEdit={() => router.push("/blog/new")}
    />
  );
}
