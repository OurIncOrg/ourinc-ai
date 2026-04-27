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
import Anthropic from "@anthropic-ai/sdk";

const DEFAULT_MODEL = "claude-sonnet-4-6";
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
  const server = new McpServer({ name: "ourinc-ai-skills", version: "1.0.0" });

  // ── list_skills ────────────────────────────────────────────────────────────
  server.registerTool("list_skills", {
    description: "Browse the OurInc AI Skills catalog. Returns name, category, and description for each skill. Use get_skill to fetch the full prompt body.",
    inputSchema: {
      category: z.string().optional().describe(
        "Filter by category slug: writing, engineering, marketing, finance, legal, hr, sales, product, operations, research, healthcare, education, media, concierge, meta, design, reading"
      ),
      query: z.string().optional().describe("Keyword search across name and description"),
      limit: z.number().int().min(1).max(100).optional().describe("Max results (default 50)"),
    },
  }, async ({ category, query, limit = 50 }) => {
    let skills = RAW;
    if (category) skills = skills.filter(s => s.category === category);
    if (query) {
      const lq = query.toLowerCase();
      skills = skills.filter(s =>
        s.name.toLowerCase().includes(lq) ||
        (s.description || "").toLowerCase().includes(lq)
      );
    }
    return {
      content: [{
        type: "text",
        text: JSON.stringify(
          skills.slice(0, limit).map(s => ({
            name: s.name,
            category: s.category,
            description: cleanDesc(s.description),
            url: skillUrl(s),
          })),
          null, 2
        ),
      }],
    };
  });

  // ── get_skill ──────────────────────────────────────────────────────────────
  server.registerTool("get_skill", {
    description: "Fetch the full SKILL.md content — system prompt, trigger phrases, usage notes, and worked examples.",
    inputSchema: {
      name: z.string().describe("Exact skill name, e.g. 'code-review', 'docx', 'marketing-strategy'"),
    },
  }, async ({ name }) => {
    const skill = RAW.find(s => s.name === name);
    if (!skill) {
      return {
        content: [{ type: "text", text: `Skill "${name}" not found. Use list_skills to browse.` }],
        isError: true,
      };
    }
    return {
      content: [{
        type: "text",
        text: [`# ${skill.name}`, `**Category:** ${skill.category}`, `**Description:** ${cleanDesc(skill.description)}`, `**URL:** ${skillUrl(skill)}`, "", "---", "", skill.body].join("\n"),
      }],
    };
  });

  // ── search_skills ──────────────────────────────────────────────────────────
  server.registerTool("search_skills", {
    description: "Full-text search across skill names, descriptions, and body content. Returns up to 20 matches.",
    inputSchema: {
      query: z.string().describe("Search term"),
      include_body: z.boolean().optional().describe("Include full SKILL.md body in results (default false)"),
    },
  }, async ({ query, include_body = false }) => {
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
        text: results.length ? JSON.stringify(results, null, 2) : `No skills found matching "${query}"`,
      }],
    };
  });

  // ── get_categories ─────────────────────────────────────────────────────────
  server.registerTool("get_categories", {
    description: "List all skill categories with skill counts.",
    inputSchema: {},
  }, async () => {
    const counts = {};
    for (const s of RAW) counts[s.category] = (counts[s.category] || 0) + 1;
    const cats = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }));
    return { content: [{ type: "text", text: JSON.stringify(cats, null, 2) }] };
  });

  // ── run_skill ──────────────────────────────────────────────────────────────
  server.registerTool("run_skill", {
    description: "Execute an AI skill end-to-end: builds the prompt from the skill body and your inputs, calls Claude, and returns the result. Requires ANTHROPIC_API_KEY on the server.",
    inputSchema: {
      name: z.string().describe(
        "Skill name as returned by list_skills, e.g. 'code-review', 'docx', 'marketing-strategy'"
      ),
      inputs: z.record(z.string()).optional().describe(
        "Key-value pairs matching the skill's input fields, e.g. {\"language\":\"Python\",\"code\":\"def foo(): pass\"}. Call get_skill first to see the available input fields."
      ),
      model: z.string().optional().describe(`Claude model to use (default: ${DEFAULT_MODEL})`),
    },
  }, async ({ name, inputs = {}, model = DEFAULT_MODEL }) => {
    const skill = RAW.find(s => s.name === name);
    if (!skill) {
      return {
        content: [{ type: "text", text: `Skill "${name}" not found. Use list_skills to browse.` }],
        isError: true,
      };
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return {
        content: [{ type: "text", text: "ANTHROPIC_API_KEY is not set on the server." }],
        isError: true,
      };
    }

    const inputLines = Object.entries(inputs).map(([k, v]) => `${k}: ${v}`).join("\n");
    const userMessage = inputLines ? `Run this skill with the following inputs:\n\n${inputLines}` : "Run this skill.";

    try {
      const client = new Anthropic({ apiKey });
      const response = await client.messages.create({
        model,
        max_tokens: 4096,
        system: skill.body || `You are an expert executing the "${skill.name}" skill. ${cleanDesc(skill.description)}`,
        messages: [{ role: "user", content: userMessage }],
      });

      const text = response.content.filter(b => b.type === "text").map(b => b.text).join("\n");
      return {
        content: [{
          type: "text",
          text: [`**Skill:** ${skill.name}  |  **Model:** ${model}  |  **Tokens:** ${response.usage.input_tokens} in / ${response.usage.output_tokens} out`, "", "---", "", text].join("\n"),
        }],
      };
    } catch (err) {
      return {
        content: [{ type: "text", text: `Claude API error: ${err.message}` }],
        isError: true,
      };
    }
  });

  return server;
}

// ── Express router ──────────────────────────────────────────────────────────
const router = Router();

router.get("/", (req, res) => {
  const base = `${req.protocol}://${req.get("host")}`;
  res.json({
    name: "OurInc AI Skills MCP Server",
    version: "1.0.0",
    description: `${RAW.length} AI skill tools for every profession.`,
    mcp_endpoint: `${base}/api/mcp`,
    tools: ["list_skills", "get_skill", "search_skills", "get_categories", "run_skill"],
    config_example: { mcpServers: { ourinc: { type: "http", url: `${base}/api/mcp` } } },
    docs: `${base}/openapi.json`,
  });
});

router.post("/", async (req, res) => {
  try {
    const server    = buildServer();
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    res.on("close", () => { transport.close(); server.close(); });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (err) {
    if (!res.headersSent) res.status(500).json({ error: err.message });
  }
});

router.delete("/", (_req, res) => res.status(405).json({ error: "Stateless server — no session to delete" }));

export default router;
