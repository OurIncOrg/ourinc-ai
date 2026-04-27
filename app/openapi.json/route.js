import { TOTAL_SKILLS } from "../../src/lib/helpers.js";

export const dynamic = "force-static";

export async function GET(req) {
  const host = req.headers.get("host") || "skills.ourinc.com";
  const proto = host.startsWith("localhost") ? "http" : "https";
  const BASE = `${proto}://${host}`;

  const spec = {
    openapi: "3.1.0",
    info: {
      title: "OurInc AI Skills API",
      version: "1.0.0",
      description: `REST API exposing ${TOTAL_SKILLS} AI skill files — structured Claude instructions for every profession. Free and open source (MIT).`,
      contact: { url: "https://github.com/ourinc/ai-skills" },
      license: { name: "MIT", url: "https://opensource.org/licenses/MIT" },
    },
    servers: [{ url: `${BASE}/api`, description: "Production / development" }],
    paths: {
      "/skills": {
        get: {
          operationId: "listSkills",
          summary: "List all skills",
          description: "Returns the full skill catalog. Supports filtering by category and keyword search.",
          tags: ["Skills"],
          parameters: [
            { name: "category", in: "query", schema: { type: "string" }, description: "Filter by category slug (e.g. engineering, marketing)" },
            { name: "q",        in: "query", schema: { type: "string" }, description: "Keyword search across name and description" },
            { name: "limit",    in: "query", schema: { type: "integer", default: 622, maximum: 622 }, description: "Max results" },
          ],
          responses: {
            200: {
              description: "Success",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      total: { type: "integer" },
                      skills: {
                        type: "array",
                        items: { $ref: "#/components/schemas/SkillSummary" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/skills/categories": {
        get: {
          operationId: "listCategories",
          summary: "List all categories",
          description: "Returns all categories with skill counts.",
          tags: ["Skills"],
          responses: {
            200: {
              description: "Success",
              content: {
                "application/json": {
                  schema: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        name:  { type: "string" },
                        count: { type: "integer" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/skills/{name}": {
        get: {
          operationId: "getSkill",
          summary: "Get a skill by name",
          description: "Returns full skill details including the complete SKILL.md body.",
          tags: ["Skills"],
          parameters: [
            { name: "name", in: "path", required: true, schema: { type: "string" }, description: "Skill name, e.g. code-review" },
          ],
          responses: {
            200: {
              description: "Success",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/SkillDetail" },
                },
              },
            },
            404: { description: "Skill not found" },
          },
        },
      },
      "/mcp": {
        get: {
          operationId: "getMcpInfo",
          summary: "MCP server information",
          description: "Returns MCP server metadata and connection config for AI editors.",
          tags: ["MCP"],
          responses: {
            200: { description: "MCP server info JSON" },
          },
        },
        post: {
          operationId: "mcpJsonRpc",
          summary: "MCP JSON-RPC endpoint",
          description: "StreamableHTTP Model Context Protocol endpoint. Send MCP JSON-RPC messages to call list_skills, get_skill, search_skills, or get_categories as tools.",
          tags: ["MCP"],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  description: "MCP JSON-RPC 2.0 message",
                  properties: {
                    jsonrpc: { type: "string", enum: ["2.0"] },
                    method:  { type: "string" },
                    params:  { type: "object" },
                    id:      { type: ["string", "integer", "null"] },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "MCP JSON-RPC response" },
          },
        },
      },
    },
    components: {
      schemas: {
        SkillSummary: {
          type: "object",
          properties: {
            name:        { type: "string", description: "Unique skill identifier" },
            category:    { type: "string", description: "Category slug" },
            description: { type: "string", description: "Short description (max 200 chars)" },
            url:         { type: "string", format: "uri", description: "Canonical skill page URL" },
          },
        },
        SkillDetail: {
          type: "object",
          properties: {
            name:        { type: "string" },
            category:    { type: "string" },
            description: { type: "string" },
            url:         { type: "string", format: "uri" },
            body:        { type: "string", description: "Full SKILL.md content (Markdown)" },
            path:        { type: "string", description: "Relative path to the skill file" },
          },
        },
      },
    },
    tags: [
      { name: "Skills", description: "Browse and retrieve AI skill files" },
      { name: "MCP",    description: "Model Context Protocol integration for AI agents" },
    ],
  };

  return Response.json(spec, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
