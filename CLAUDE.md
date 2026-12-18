# Red Hat Security Data API MCP Server

## What This Is

A Model Context Protocol (MCP) server written in TypeScript that wraps the
[Red Hat Security Data API v1.0](https://access.redhat.com/hydra/rest/securitydata).
It gives LLMs like Claude live access to query CSAF advisories, CVEs, and OVAL
stream data through six typed tools.

## Project Structure

```
src/
  index.ts              Entry point — picks stdio (default) or HTTP transport
  server.ts             createServer() — registers all 6 tools on a new McpServer
  http.ts               Streamable HTTP transport, stateless, POST /mcp + GET /healthz
  api-client.ts         HTTP client — fetch-based, gzip-aware, configurable base URL
  tools/
    csaf.ts             search_csaf, get_csaf_details (Zod schemas + handlers)
    cve.ts              search_cves, get_cve_details
    oval.ts             list_oval_streams, get_oval_stream
skills/
  redhat-security-data/
    SKILL.md            Claude skill — investigation patterns, tool chaining, domain knowledge
docs/
  building.md           Build from source, container (Podman), env vars
  claude-desktop-setup.md  Claude Desktop and Claude Code MCP client config
  tools.md              Parameter reference for all six tools
Containerfile           Multi-stage production build (UBI 9, nodejs:22)
build.sh                Podman container image build script
podman-compose.yml      Shared HTTP instance on 127.0.0.1:3000
deploy/
  redhat-security-data-mcp.container  Rootless Quadlet unit: shared HTTP instance as a systemd user service
```

## Tech Stack

- **Language**: TypeScript (Node.js v22+, ES2022, Node16 module resolution)
- **MCP SDK**: `@modelcontextprotocol/sdk` (official TypeScript SDK, not FastMCP) — `McpServer` class with `StdioServerTransport` or `StreamableHTTPServerTransport`
- **HTTP**: `express` via the SDK's `createMcpExpressApp` (JSON parsing + Host header validation)
- **Validation**: `zod` — all tool inputs have Zod schemas with LLM-facing descriptions
- **Outbound HTTP**: Native `fetch` (no axios) — the API returns gzip by default and fetch handles it
- **Container**: UBI 9 (`ubi9/ubi` builder, `ubi9/ubi-minimal` runtime, `nodejs:22` module), multi-stage build, runs as UID 1001

## MCP Tools

| Tool | API Endpoint | Purpose |
|------|-------------|---------|
| `search_csaf` | `GET /csaf.json` | Search advisories by date, severity, CVE, package, RHSA ID |
| `get_csaf_details` | `GET /csaf/{RHSA_ID}.json` | Full CSAF/VEX document for one advisory |
| `search_cves` | `GET /cve.json` | Search CVEs by date, severity, CVSS, CWE, package, product |
| `get_cve_details` | `GET /cve/{CVE_ID}.json` | Full CVE details: severity, CVSS, affected releases, mitigation |
| `list_oval_streams` | `GET /oval/ovalstreams.json` | List OVAL v2 streams by label or date |
| `get_oval_stream` | `GET /oval/ovalstreams/{BASE}.json` | OVAL definitions for a product (e.g. RHEL9) |

## Build & Run

```bash
npm install
npm run build
npm start                # runs on stdio
npm start -- --transport http   # one shared instance on http://127.0.0.1:3000/mcp
```

Container:
```bash
./build.sh               # podman build
podman compose up --build # shared HTTP instance on localhost:3000
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `REDHAT_SECURITY_API_URL` | `https://access.redhat.com/hydra/rest/securitydata` | API base URL |
| `REDHAT_SECURITY_API_TIMEOUT_MS` | `30000` | Timeout for each Red Hat API request |
| `MCP_MAX_OUTPUT_CHARS` | `100000` | Truncate tool output longer than this (about 25K tokens); `0` disables |
| `MCP_TRANSPORT` | `stdio` | `stdio` or `http` (`--transport`/`--http` flags override) |
| `MCP_HOST` | `127.0.0.1` | HTTP bind address |
| `MCP_PORT` | `3000` | HTTP port |
| `MCP_ALLOWED_HOSTS` | loopback names if `MCP_HOST` is loopback | Accepted `Host` header names (DNS rebinding protection) |

## Connecting to Claude

### Claude Desktop / Claude Code

Add to MCP client config (e.g. `claude_desktop_config.json` or `.mcp.json`):

```json
{
  "mcpServers": {
    "redhat-security-data": {
      "command": "node",
      "args": ["/path/to/redhat-security-data-api-mcp/dist/index.js"]
    }
  }
}
```

Or via podman:
```json
{
  "mcpServers": {
    "redhat-security-data": {
      "command": "podman",
      "args": ["run", "-i", "--rm", "redhat-security-data-mcp"]
    }
  }
}
```

See `docs/claude-desktop-setup.md` for full details.

## Claude Skill

`skills/redhat-security-data/SKILL.md` teaches Claude:
- **When to use each tool** based on the type of question
- **Investigation patterns** — multi-step tool chains for common scenarios:
  - "Is product X affected by CVE-YYYY-NNNNN?"
  - "What critical CVEs were published this week?"
  - "What advisories fix this CVE?"
  - "What vulnerabilities affect package X?"
  - "Is RHEL 9 affected by recent high-severity CVEs?"
  - "Summarize advisory RHSA-YYYY:NNNNN"
- **Domain knowledge** — severity levels, package state values, when to use CSAF vs CVE vs OVAL

## Integration with RHACS Vulnerability Analysis

This MCP server is referenced by the RHACS vulnerability analysis skill at:
`/home/danclark/workspace/rhacs_report_analysis/skills/rhacs-vulnerability-analysis/SKILL.md`

The RHACS skill's Phase 2 (CVE affected status) and Phase 3 (fix version
resolution) can use this MCP server as a live data source instead of requiring
pre-pulled CVE JSON files:

- **Phase 2**: `get_cve_details` replaces the pre-downloaded CVE JSON directory
- **Phase 3**: `get_csaf_details` and `search_csaf` replace manual CSAF fetches
  for z-stream version extraction

Both phases offer "Option A: MCP server" (preferred, interactive) and
"Option B: shell script" (batch, pre-pulled files) workflows.

## Design Decisions

- **Native fetch over axios**: The Red Hat API returns gzip-compressed responses
  by default. Node.js 22+ `fetch` handles decompression transparently, so no
  extra dependency is needed.
- **Zod schemas with descriptions**: Every tool parameter has a `.describe()`
  string written for LLM consumption — these are what Claude reads to decide
  which tool to call and how to populate parameters.
- **Error handling returns text, not throws**: Tool handlers catch API errors and
  return human-readable error messages as tool output with `isError: true` so
  Claude can reason about the failure rather than getting an opaque crash.
- **Containerfile over Dockerfile**: Project uses Podman tooling throughout
  (Containerfile, build.sh with podman, podman-compose.yml).
- **Stateless HTTP**: Each `POST /mcp` gets a fresh server and transport (no session IDs). The tools hold no per-client state, so one process can serve every Claude session without session bookkeeping.
- **Logging to stderr**: The MCP stdio transport uses stdout for protocol
  messages. All server logging goes to stderr to avoid corrupting the transport.

## API Documentation

The full Red Hat Security Data API documentation is in:
- `Red_Hat_Security_Data_API-1.0-Red_Hat_Security_Data_API-en-US.md`
- `Red_Hat_Security_Data_API-1.0-Red_Hat_Security_Data_API-en-US.pdf`

Base URL: `https://access.redhat.com/hydra/rest/securitydata`

Supports JSON, XML, and HTML formats. The API is public and requires no
authentication.
