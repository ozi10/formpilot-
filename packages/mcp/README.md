# fillin-mcp

MCP server for Fillinn. Lets Claude, Cursor or any MCP client create forms, share them and read leads.

1. In the Fillinn dashboard open **API access** and create a token.
2. Add this to your MCP client settings:

```json
{
  "mcpServers": {
    "fillin": {
      "command": "npx",
      "args": ["-y", "fillin-mcp"],
      "env": { "FILLIN_API_TOKEN": "fpk_...", "FILLIN_BASE_URL": "https://app.fillinn.in" }
    }
  }
}
```

Tools: `list_templates`, `list_forms`, `get_form`, `create_form`, `update_form`, `list_submissions`.
