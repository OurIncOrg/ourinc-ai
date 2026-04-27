import { TOTAL_SKILLS } from "../../src/lib/helpers.js";
import SkillsClient from "./skills-client.jsx";

export const metadata = {
  title: "Browse Skills",
  description: `Browse ${TOTAL_SKILLS} AI skills across 17 professional categories — engineering, marketing, finance, legal, design, and more. Filter, search, and copy ready-to-use prompts.`,
  openGraph: {
    title: `Browse ${TOTAL_SKILLS} AI Skills | OurInc`,
    description: "Search and filter 622 skills by profession. Copy any prompt in seconds.",
  },
};

export default function SkillsPage() {
  return <SkillsClient />;
}
