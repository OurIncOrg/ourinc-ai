"use client";
import { useRouter } from "next/navigation";
import LandingPage from "../src/components/LandingPage.jsx";
import { skillUrl } from "../src/lib/slugs.js";

export default function LandingClient() {
  const router = useRouter();
  return (
    <LandingPage
      onBrowse={() => router.push("/skills")}
      onStats={() => router.push("/analytics")}
      onSkill={(s) => router.push(skillUrl(s))}
    />
  );
}
