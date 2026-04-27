#!/usr/bin/env node
import { startServer } from "../src/server.js";
startServer().catch((err) => {
  process.stderr.write(`[ourinc-mcp] Fatal: ${err.message}\n`);
  process.exit(1);
});
