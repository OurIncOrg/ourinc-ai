#!/usr/bin/env node
// Copies the latest skills.json into the MCP package before publishing.
import { copyFileSync, statSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const src  = join(root, "src/data/skills.json");
const dest = join(root, "packages/mcp-skills/data/skills.json");

copyFileSync(src, dest);
const size = (statSync(dest).size / 1024 / 1024).toFixed(1);
console.log(`✓ Synced skills.json → packages/mcp-skills/data/skills.json (${size} MB)`);
