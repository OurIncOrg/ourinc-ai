import { INDEX, CATEGORIES, TOTAL_SKILLS } from "../../src/lib/helpers.js";

export const dynamic = "force-static";

export async function GET() {
  const BASE = "https://skills.ourinc.com";

  const categoryLines = Object.entries(CATEGORIES)
    .map(([key, c]) => {
      const count = INDEX.filter(s => s.category === key).length;
      return `- [${c.label} Skills](${BASE}/skills?cat=${key}): ${c.blurb} (${count} skills)`;
    })
    .join("\n");

  const sampleSkills = INDEX
    .slice(0, 12)
    .map(s => `- [${s.name}](${BASE}/skills/${s.category}/${s.name}): ${(s.tagline || s.description || "").replace(/^\s*\|?\s*/,"").replace(/\n.*/,"").trim().slice(0, 80)}`)
    .join("\n");

  const text = `\
# OurInc AI Skills

> A free, open-source catalog of ${TOTAL_SKILLS} proven AI skill files — structured Claude instructions for every profession. Each skill encodes a specific real-work task with defined inputs, expected outputs, and worked examples. Browse by profession, fill in your context, and get a ready-to-paste prompt in seconds. MIT licensed.

## Browse by Category

${categoryLines}

## How to Use Skills with AI Agents

AI agents and tools can access this catalog in three ways:

- **MCP Server (recommended)**: Connect to \`${BASE}/api/mcp\` as a StreamableHTTP MCP server. This exposes list_skills, get_skill, search_skills, and get_categories as native tools in Claude Desktop, Claude Code, Cursor, or Windsurf.
- **REST API**: \`GET ${BASE}/api/skills\` returns all skills as JSON. \`GET ${BASE}/api/skills/{name}\` returns the full SKILL.md body. Supports ?category= and ?q= filters.
- **npx**: Run \`npx @ourinc/mcp-skills\` to install the MCP server locally via stdio transport.

## API Endpoints

- [Skills REST API](${BASE}/api/skills): JSON catalog — all ${TOTAL_SKILLS} skills with name, category, description
- [MCP Endpoint](${BASE}/api/mcp): Model Context Protocol StreamableHTTP server for AI agents
- [OpenAPI Spec](${BASE}/openapi.json): Full API documentation in OpenAPI 3.1 format

## Site Pages

- [Home](${BASE}/): Landing page with install instructions and overview
- [Browse Skills](${BASE}/skills): Interactive skill browser with search and category filters
- [About](${BASE}/about): What OurInc AI Skills is, how skills work, who they're for
- [Analytics](${BASE}/analytics): Community engagement statistics across the catalog
- [Blog](${BASE}/blog): Tutorials, case studies, and deep dives on AI skills
- [Skills in the Wild](${BASE}/references): External resources that reference specific skills

## Sample Skills

${sampleSkills}

## Optional

- [Sitemap](${BASE}/sitemap.xml): Full XML sitemap with all skill, blog, and page URLs
- [GitHub](https://github.com/ourinc/ai-skills): Source code, issue tracker, contribution guide
`;

  return new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
