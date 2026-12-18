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

## Shared HTTP instance (one server for every session)

With stdio, every Claude session starts its own copy of the server. To run one instance instead, start it in HTTP mode (see [building.md](building.md#http-mode-one-shared-instance)):

```bash
podman compose up -d --build          # container, on http://localhost:3000/mcp
# or as a systemd user service that starts at boot: see building.md, "Run as a systemd service (Quadlet)"
# or from source:
npm start -- --transport http
```

### Claude Code

Register it once for all projects:

```bash
claude mcp add --transport http --scope user redhat-security-data http://localhost:3000/mcp
```

Or in a project's `.mcp.json`:

```json
{
  "mcpServers": {
    "redhat-security-data": {
      "type": "http",
      "url": "http://localhost:3000/mcp"
    }
  }
}
```

If you already have a stdio entry with the same name, remove it first (`claude mcp remove --scope user redhat-security-data`).

### Claude Desktop

Claude Desktop's config file starts local stdio servers. To point it at the shared HTTP instance, use the `mcp-remote` bridge:

```json
{
  "mcpServers": {
    "redhat-security-data": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "http://localhost:3000/mcp"]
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
