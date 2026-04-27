/**
 * MCP (Model Context Protocol) HTTP endpoint.
 * Any MCP-compatible client — Claude Desktop, Claude Code, Cursor, Windsurf —
 * can connect here and call OurInc skills as native tools.
 *
 * Config for .mcp.json / claude_desktop_config.json:
 *   {
 *     "mcpServers": {
 *       "ourinc": {
 *         "type": "http",
 *         "url": "http://localhost:3001/api/mcp"
 *       }
 *     }
 *   }
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { Router } from "express";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { z } from "zod";

const __dir = dirname(fileURLToPath(import.meta.url));
const RAW   = JSON.parse(readFileSync(join(__dir, "../../src/data/skills.json"), "utf8"));

function cleanDesc(raw = "") {
  return raw.replace(/^\s*\|\s*/m, "").replace(/\n/g, " ").trim().slice(0, 200);
}
function toSlug(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
function skillUrl(s) {
  return `https://skills.ourinc.com/skills/${toSlug(s.category)}/${toSlug(s.name)}`;
}

/** Build a fresh McpServer for each request (stateless). */
function buildServer() {
  const server = new McpServer({
    name: "ourinc-ai-skills",
    version: "1.0.0",
  });

  // ── Tool 1: list_skills ─────────────────────────────────────────────────
  server.tool(
    "list_skills",
    "Browse the OurInc AI Skills catalog. Returns name, category, and description for each skill. Use get_skill to fetch the full prompt body.",
    {
      category: z.string().optional().describe(
        "Filter by category slug: writing, engineering, marketing, finance, legal, hr, sales, product, operations, research, healthcare, education, media, concierge, meta, design, reading"
      ),
      query: z.string().optional().describe("Keyword search across name and description"),
      limit: z.number().int().min(1).max(100).optional().describe("Max results (default 50)"),
    },
    async ({ category, query, limit = 50 }) => {
      let skills = RAW;
      if (category) skills = skills.filter(s => s.category === category);
      if (query) {
        const lq = query.toLowerCase();
        skills = skills.filter(s =>
          s.name.toLowerCase().includes(lq) ||
          (s.description || "").toLowerCase().includes(lq)
        );
      }
      skills = skills.slice(0, limit);
      return {
        content: [{
          type: "text",
          text: JSON.stringify(
            skills.map(s => ({
              name: s.name,
              category: s.category,
              description: cleanDesc(s.description),
              url: skillUrl(s),
            })),
            null, 2
          ),
        }],
      };
    }
  );

  // ── Tool 2: get_skill ───────────────────────────────────────────────────
  server.tool(
    "get_skill",
    "Fetch the full content of a specific AI skill — includes the complete SKILL.md body with system prompt, trigger phrases, usage notes, and worked examples.",
    {
      name: z.string().describe("Exact skill name, e.g. 'code-review', 'docx', 'marketing-strategy'"),
    },
    async ({ name }) => {
      const skill = RAW.find(s => s.name === name);
      if (!skill) {
        return {
          content: [{ type: "text", text: `Skill "${name}" not found. Use list_skills to browse available skills.` }],
          isError: true,
        };
      }
      return {
        content: [{
          type: "text",
          text: [
            `# ${skill.name}`,
            `**Category:** ${skill.category}`,
            `**Description:** ${cleanDesc(skill.description)}`,
            `**URL:** ${skillUrl(skill)}`,
            "",
            "---",
            "",
            skill.body,
          ].join("\n"),
        }],
      };
    }
  );

  // ── Tool 3: search_skills ───────────────────────────────────────────────
  server.tool(
    "search_skills",
    "Search the catalog by keyword across name, description, and body content. Returns up to 20 matches.",
    {
      query: z.string().describe("Search term"),
      include_body: z.boolean().optional().describe("Include full SKILL.md body in results (default false)"),
    },
    async ({ query, include_body = false }) => {
      const lq = query.toLowerCase();
      const results = RAW
        .filter(s =>
          s.name.toLowerCase().includes(lq) ||
          (s.description || "").toLowerCase().includes(lq) ||
          (s.body || "").toLowerCase().includes(lq)
        )
        .slice(0, 20)
        .map(s => ({
          name: s.name,
          category: s.category,
          description: cleanDesc(s.description),
          url: skillUrl(s),
          ...(include_body ? { body: s.body } : {}),
        }));

      return {
        content: [{
          type: "text",
          text: results.length
            ? JSON.stringify(results, null, 2)
            : `No skills found matching "${query}"`,
        }],
      };
    }
  );

  // ── Tool 4: get_categories ──────────────────────────────────────────────
  server.tool(
    "get_categories",
    "List all skill categories with skill counts.",
    {},
    async () => {
      const counts = {};
      for (const s of RAW) counts[s.category] = (counts[s.category] || 0) + 1;
      const cats = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .map(([name, count]) => ({ name, count }));
      return {
        content: [{ type: "text", text: JSON.stringify(cats, null, 2) }],
      };
    }
  );

  return server;
}

// ── Express router ──────────────────────────────────────────────────────────
const router = Router();

// Discovery endpoint — describe the MCP server for humans and agents
router.get("/", (req, res) => {
  const base = `${req.protocol}://${req.get("host")}`;
  res.json({
    name: "OurInc AI Skills MCP Server",
    version: "1.0.0",
    description: `${RAW.length} AI skill tools for every profession — engineering, marketing, finance, legal, design, and more.`,
    mcp_endpoint: `${base}/api/mcp`,
    tools: ["list_skills", "get_skill", "search_skills", "get_categories"],
    config_example: {
      mcpServers: {
        ourinc: {
          type: "http",
          url: `${base}/api/mcp`,
        },
      },
    },
    docs: `${base}/openapi.json`,
  });
});

// MCP StreamableHTTP — POST (JSON-RPC messages from agent clients)
router.post("/", async (req, res) => {
  try {
    const server    = buildServer();
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });

    res.on("close", () => {
      transport.close();
      server.close();
    });

    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (err) {
    if (!res.headersSent) res.status(500).json({ error: err.message });
  }
});

// MCP DELETE (session termination — required by spec even for stateless servers)
router.delete("/", (req, res) => res.status(405).json({ error: "Stateless server — no session to delete" }));

export default router;
