import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import Anthropic from "@anthropic-ai/sdk";

const DEFAULT_MODEL = "claude-sonnet-4-6";
const __dir  = dirname(fileURLToPath(import.meta.url));
const SKILLS = JSON.parse(readFileSync(join(__dir, "../data/skills.json"), "utf8"));

function cleanDesc(raw = "") {
  return raw.replace(/^\s*\|\s*/m, "").replace(/\n/g, " ").trim().slice(0, 200);
}
function toSlug(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
function skillUrl(s) {
  return `https://skills.ourinc.com/skills/${toSlug(s.category)}/${toSlug(s.name)}`;
}

export async function startServer() {
  const server = new McpServer({ name: "ourinc-ai-skills", version: "1.0.0" });

  // ── list_skills ────────────────────────────────────────────────────────────
  server.registerTool("list_skills", {
    description: `Browse the OurInc AI Skills catalog (${SKILLS.length} skills). Returns name, category, and description. Use get_skill to fetch the full prompt.`,
    inputSchema: {
      category: z.string().optional().describe(
        "Filter by category: writing, engineering, marketing, finance, legal, hr, sales, product, operations, research, healthcare, education, media, design, reading, concierge, meta"
      ),
      query: z.string().optional().describe("Keyword search across name and description"),
      limit: z.number().int().min(1).max(100).optional().describe("Max results (default 50)"),
    },
  }, async ({ category, query, limit = 50 }) => {
    let skills = SKILLS;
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
      name: z.string().describe(
        "Exact skill name as returned by list_skills, e.g. 'code-review', 'docx', 'marketing-strategy'"
      ),
    },
  }, async ({ name }) => {
    const skill = SKILLS.find(s => s.name === name);
    if (!skill) {
      return {
        content: [{ type: "text", text: `Skill "${name}" not found. Use list_skills to browse available skills.` }],
        isError: true,
      };
    }
    return {
      content: [{
        type: "text",
        text: [`# ${skill.name}`, `**Category:** ${skill.category}`, `**Description:** ${cleanDesc(skill.description)}`, `**URL:** ${skillUrl(skill)}`, "", "---", "", skill.body || "_No body content available._"].join("\n"),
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
    const results = SKILLS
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
    for (const s of SKILLS) counts[s.category] = (counts[s.category] || 0) + 1;
    const cats = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }));
    return { content: [{ type: "text", text: JSON.stringify(cats, null, 2) }] };
  });

  // ── run_skill ──────────────────────────────────────────────────────────────
  server.registerTool("run_skill", {
    description: "Execute an AI skill end-to-end: builds the prompt from the skill body and your inputs, calls Claude, and returns the result. Requires ANTHROPIC_API_KEY environment variable.",
    inputSchema: {
      name: z.string().describe(
        "Skill name as returned by list_skills, e.g. 'code-review', 'docx', 'marketing-strategy'"
      ),
      inputs: z.record(z.string()).optional().describe(
        "Key-value pairs for the skill's inputs, e.g. {\"language\":\"Python\",\"code\":\"def foo(): pass\"}. Call get_skill first to see available input fields."
      ),
      model: z.string().optional().describe(`Claude model to use (default: ${DEFAULT_MODEL})`),
    },
  }, async ({ name, inputs = {}, model = DEFAULT_MODEL }) => {
    const skill = SKILLS.find(s => s.name === name);
    if (!skill) {
      return {
        content: [{ type: "text", text: `Skill "${name}" not found. Use list_skills to browse.` }],
        isError: true,
      };
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return {
        content: [{
          type: "text",
          text: [
            "ANTHROPIC_API_KEY is not set.",
            "",
            "Set it before starting the MCP server:",
            "  export ANTHROPIC_API_KEY=sk-ant-...",
            "",
            "Or add it to your MCP config:",
            '  "env": { "ANTHROPIC_API_KEY": "sk-ant-..." }',
          ].join("\n"),
        }],
        isError: true,
      };
    }

    const inputLines = Object.entries(inputs).map(([k, v]) => `${k}: ${v}`).join("\n");
    const userMessage = inputLines
      ? `Run this skill with the following inputs:\n\n${inputLines}`
      : "Run this skill.";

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
          text: [
            `**Skill:** ${skill.name}  |  **Model:** ${model}  |  **Tokens:** ${response.usage.input_tokens} in / ${response.usage.output_tokens} out`,
            "",
            "---",
            "",
            text,
          ].join("\n"),
        }],
      };
    } catch (err) {
      return {
        content: [{ type: "text", text: `Claude API error: ${err.message}` }],
        isError: true,
      };
    }
  });

  // ── Connect via stdio ──────────────────────────────────────────────────────
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
