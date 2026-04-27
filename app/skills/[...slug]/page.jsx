import { INDEX, CATEGORIES } from "../../../src/lib/helpers.js";
import { skillPathToSegments, segmentsToSkill } from "../../../src/lib/slugs.js";
import SkillDetailClient from "./skill-detail-client.jsx";

function cleanDesc(raw) {
  if (!raw) return "";
  return raw.replace(/^\s*\|\s*/m, "").replace(/\n/g, " ").trim().slice(0, 160);
}

// Pre-generate every skill page at build time
export async function generateStaticParams() {
  return INDEX.map((skill) => ({
    slug: skillPathToSegments(skill.path),
  }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const skill = segmentsToSkill(slug);
  if (!skill) return { title: "Skill not found" };

  const category = CATEGORIES[skill.category];
  const categoryLabel = category?.label || skill.category;

  return {
    title: skill.name,
    description: cleanDesc(skill.tagline || skill.description),
    keywords: [
      skill.name,
      categoryLabel,
      "AI skill",
      "Claude",
      "prompt",
      "productivity",
    ],
    openGraph: {
      title: `${skill.name} — AI Skill`,
      description: cleanDesc(skill.tagline || skill.description),
      type: "article",
    },
    twitter: {
      card: "summary",
      title: `${skill.name} | OurInc AI Skills`,
      description: cleanDesc(skill.tagline || skill.description),
    },
  };
}

export default async function SkillDetailPage({ params }) {
  const { slug } = await params;
  const skill = segmentsToSkill(slug);

  return (
    <>
      {/* Structured data for search engines */}
      {skill && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "HowTo",
              name: skill.name,
              description: cleanDesc(skill.tagline || skill.description),
              tool: [{ "@type": "HowToTool", name: "Claude AI" }],
            }),
          }}
        />
      )}
      <SkillDetailClient slug={slug} />
    </>
  );
}
