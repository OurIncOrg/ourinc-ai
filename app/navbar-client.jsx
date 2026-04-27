"use client";
import { useRouter, usePathname } from "next/navigation";
import Navbar from "../src/components/Navbar.jsx";

export default function NavbarClient() {
  const router = useRouter();
  const pathname = usePathname();

  const currentView =
    pathname === "/"                        ? "home"
    : pathname === "/about"                ? "about"
    : pathname === "/skills"               ? "list"
    : pathname.startsWith("/skills/")      ? "detail"
    : pathname === "/blog"                 ? "blog"
    : pathname.startsWith("/blog/")        ? "blog-post"
    : pathname === "/references"           ? "references"
    : pathname.startsWith("/references/")  ? "reference-detail"
    : pathname === "/analytics"            ? "stats"
    : pathname === "/news"                 ? "news"
    : pathname === "/learn"                ? "learn"
    : pathname.startsWith("/learn/")       ? "learn"
    : pathname === "/community"            ? "community"
    : "home";

  return (
    <Navbar
      onHome={() => router.push("/")}
      onAbout={() => router.push("/about")}
      onBrowse={() => router.push("/skills")}
      onBlog={() => router.push("/blog")}
      onRefs={() => router.push("/references")}
      onStats={() => router.push("/analytics")}
      onNews={() => router.push("/news")}
      onLearn={() => router.push("/learn")}
      onCommunity={() => router.push("/community")}
      currentView={currentView}
    />
  );
}
