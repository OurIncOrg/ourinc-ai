# @ourinc/mcp-skills

> 622 AI skills as MCP tools — instant access to expert AI instructions for every profession inside Claude Desktop, Claude Code, Cursor, Windsurf, or any MCP-compatible editor.

## Install in 60 seconds

### Claude Desktop / Code (MCP Server)

```bash
npx @ourinc/mcp-skills
```

Or add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "ourinc": {
      "command": "npx",
      "args": ["@ourinc/mcp-skills"]
    }
  }
}
```

### Cursor / Windsurf (`.mcp.json`)

```json
{
  "mcpServers": {
    "ourinc": {
      "command": "npx",
      "args": ["@ourinc/mcp-skills"]
    }
  }
}
```

## Available Tools

Once connected, your AI editor gets four tools:

| Tool | Description |
|------|-------------|
| `list_skills` | Browse the catalog. Filter by category or keyword. |
| `get_skill` | Fetch full SKILL.md body — system prompt, examples, usage notes. |
| `search_skills` | Full-text search across name, description, and body. |
| `get_categories` | List all 17 categories with skill counts. |

## Categories

Engineering · Marketing · Finance · Legal · HR & People · Sales · Product · Operations · Research · Writing · Design · Healthcare · Education · Media · Concierge · File Reading · Meta / AI

## Links

- **Browse online**: [skills.ourinc.com](https://skills.ourinc.com)
- **GitHub**: [github.com/ourinc/ai-skills](https://github.com/ourinc/ai-skills)
- **HTTP MCP endpoint**: `https://skills.ourinc.com/api/mcp`
- **REST API**: `https://skills.ourinc.com/api/skills`

## License

MIT
