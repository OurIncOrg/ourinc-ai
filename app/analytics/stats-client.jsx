"use client";
import { useRouter } from "next/navigation";
import StatsPage from "../../src/components/StatsPage.jsx";
import { skillUrl } from "../../src/lib/slugs.js";
import { INDEX } from "../../src/lib/helpers.js";

export default function StatsClient() {
  const router = useRouter();
  return (
    <StatsPage
      onSkill={(name) => {
        const skill = INDEX.find((s) => s.name === name);
        if (skill) router.push(skillUrl(skill));
      }}
    />
  );
}
