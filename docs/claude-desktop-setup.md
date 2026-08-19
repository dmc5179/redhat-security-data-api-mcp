# Connecting to Claude Desktop

## Claude Desktop Configuration

Add this MCP server to your Claude Desktop config file:

- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`
- **Linux:** `~/.config/Claude/claude_desktop_config.json`

### Option 1: Run from source (Node.js)

After building (`npm install && npm run build`), add the following to your config:

```json
{
  "mcpServers": {
    "redhat-security-data": {
      "command": "node",
      "args": ["/absolute/path/to/redhat-security-data-api-mcp/dist/index.js"]
    }
  }
}
```

Replace `/absolute/path/to/` with the actual path to this repository on your machine.

### Option 2: Run with Podman

```json
{
  "mcpServers": {
    "redhat-security-data": {
      "command": "podman",
      "args": ["run", "-i", "--rm", "quay.io/danclark/redhat-security-data-mcp:latest"]
    }
  }
}
```

Make sure you've built the image first: `./build.sh` (or `podman build -t redhat-security-data-mcp -f Containerfile .`)

## Claude Code (CLI) Configuration

Add to your project's `.mcp.json` or Claude Code settings:

```json
{
  "mcpServers": {
    "redhat-security-data": {
      "command": "node",
      "args": ["/absolute/path/to/redhat-security-data-api-mcp/dist/index.js"]
    }
  }
}
```

## Verifying the Connection

Once configured, restart Claude Desktop (or Claude Code). You should see the six tools available:

- `search_csaf` -- Search CSAF advisory documents
- `get_csaf_details` -- Get full CSAF details for a specific RHSA
- `search_cves` -- Search CVEs with various filters
- `get_cve_details` -- Get full CVE details
- `list_oval_streams` -- List OVAL v2 stream files
- `get_oval_stream` -- Get OVAL stream data for a product

Try asking Claude: "Search for critical CVEs from the last 7 days using the Red Hat Security Data API."
