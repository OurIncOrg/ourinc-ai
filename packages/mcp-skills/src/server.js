import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dir = dirname(fileURLToPath(import.meta.url));
const SKILLS = JSON.parse(
  readFileSync(join(__dir, "../data/skills.json"), "utf8")
);

function cleanDesc(raw = "") {
  return raw
    .replace(/^\s*\|\s*/m, "")
    .replace(/\n/g, " ")
    .trim()
    .slice(0, 200);
}

function toSlug(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function skillUrl(s) {
  return `https://skills.ourinc.com/skills/${toSlug(s.category)}/${toSlug(s.name)}`;
}

export async function startServer() {
  const server = new McpServer({
    name: "ourinc-ai-skills",
    version: "1.0.0",
  });

  // ── list_skills ────────────────────────────────────────────────────────────
  server.tool(
    "list_skills",
    `Browse the OurInc AI Skills catalog (${SKILLS.length} skills). Returns name, category, and description. Use get_skill to fetch the full prompt.`,
    {
      category: z.string().optional().describe(
        "Filter by category: writing, engineering, marketing, finance, legal, hr, sales, product, operations, research, healthcare, education, media, design, reading, concierge, meta"
      ),
      query: z.string().optional().describe("Keyword search across name and description"),
      limit: z.number().int().min(1).max(100).optional().describe("Max results (default 50)"),
    },
    async ({ category, query, limit = 50 }) => {
      let skills = SKILLS;
      if (category) {
        skills = skills.filter((s) => s.category === category);
      }
      if (query) {
        const lq = query.toLowerCase();
        skills = skills.filter(
          (s) =>
            s.name.toLowerCase().includes(lq) ||
            (s.description || "").toLowerCase().includes(lq)
        );
      }
      skills = skills.slice(0, limit);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              skills.map((s) => ({
                name: s.name,
                category: s.category,
                description: cleanDesc(s.description),
                url: skillUrl(s),
              })),
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // ── get_skill ──────────────────────────────────────────────────────────────
  server.tool(
    "get_skill",
    "Fetch the full SKILL.md content for a specific skill — system prompt, trigger phrases, usage notes, and worked examples.",
    {
      name: z.string().describe(
        "Exact skill name as returned by list_skills, e.g. 'code-review', 'docx', 'marketing-strategy'"
      ),
    },
    async ({ name }) => {
      const skill = SKILLS.find((s) => s.name === name);
      if (!skill) {
        return {
          content: [
            {
              type: "text",
              text: `Skill "${name}" not found. Use list_skills to browse available skills.`,
            },
          ],
          isError: true,
        };
      }
      return {
        content: [
          {
            type: "text",
            text: [
              `# ${skill.name}`,
              `**Category:** ${skill.category}`,
              `**Description:** ${cleanDesc(skill.description)}`,
              `**URL:** ${skillUrl(skill)}`,
              "",
              "---",
              "",
              skill.body || "_No body content available for this skill._",
            ].join("\n"),
          },
        ],
      };
    }
  );

  // ── search_skills ──────────────────────────────────────────────────────────
  server.tool(
    "search_skills",
    "Full-text search across skill names, descriptions, and body content. Returns up to 20 matches.",
    {
      query: z.string().describe("Search term"),
      include_body: z
        .boolean()
        .optional()
        .describe("Include full SKILL.md body in results (default false)"),
    },
    async ({ query, include_body = false }) => {
      const lq = query.toLowerCase();
      const results = SKILLS.filter(
        (s) =>
          s.name.toLowerCase().includes(lq) ||
          (s.description || "").toLowerCase().includes(lq) ||
          (s.body || "").toLowerCase().includes(lq)
      )
        .slice(0, 20)
        .map((s) => ({
          name: s.name,
          category: s.category,
          description: cleanDesc(s.description),
          url: skillUrl(s),
          ...(include_body ? { body: s.body } : {}),
        }));

      return {
        content: [
          {
            type: "text",
            text: results.length
              ? JSON.stringify(results, null, 2)
              : `No skills found matching "${query}"`,
          },
        ],
      };
    }
  );

  // ── get_categories ─────────────────────────────────────────────────────────
  server.tool(
    "get_categories",
    "List all skill categories with skill counts.",
    {},
    async () => {
      const counts = {};
      for (const s of SKILLS) counts[s.category] = (counts[s.category] || 0) + 1;
      const cats = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .map(([name, count]) => ({ name, count }));
      return {
        content: [{ type: "text", text: JSON.stringify(cats, null, 2) }],
      };
    }
  );

  // ── Connect via stdio ──────────────────────────────────────────────────────
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
