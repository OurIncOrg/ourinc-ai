"use client";
import { useRouter } from "next/navigation";
import SkillReferences from "../../src/components/SkillReferences.jsx";

export default function RefsClient() {
  const router = useRouter();
  return (
    <SkillReferences
      onView={(refData) => router.push(`/references/${refData.id}`)}
    />
  );
}
