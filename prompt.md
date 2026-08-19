I want to build a Model Context Protocol (MCP) server written in TypeScript using the official `@modelcontextprotocol/sdk` (or `@modelcontextprotocol/server`) to interface with the Red Hat Security Data API 1.0. 

The API documentation markdown file is ./Red_Hat_Security_Data_API-1.0-Red_Hat_Security_Data_API-en-US.md for reference.

### Project Requirements

1. **Language & Tools:**
   - Language: TypeScript (Node.js v20+)
   - MCP SDK: `@modelcontextprotocol/sdk`
   - Validation & Schema: `zod`
   - HTTP Client: `axios` or native `fetch` with automatic `gzip` decompression handling.

2. **Core MCP Tools to Implement:**
   Create clean, robustly-typed MCP tools that wrap the Red Hat Security Data API endpoints:
   - `search_csaf`: Wraps `GET /csaf.json` to search/list CSAF documents with parameters (`after`, `before`, `rhsa_ids`, `bug`, `cve`, `severity`, `package`, `created_days_ago`, `page`, `per_page`).
   - `get_csaf_details`: Wraps `GET /csaf/{RHSA_ID}.json` to fetch full CSAF details for a specific advisory.
   - `search_cves`: Wraps `GET /cve.json` to filter CVEs (`after`, `before`, `ids`, `bug`, `advisory`, `severity`, `package`, `product`, `cwe`, `cvss3_score`, `include_package_state`).
   - `get_cve_details`: Wraps `GET /cve/{CVE_ID}.json` to retrieve full details for a single CVE.
   - `list_oval_streams`: Wraps `GET /oval/ovalstreams.json` with filtering support (`label`, `after`).
   - `get_oval_stream`: Wraps `GET /oval/ovalstreams/{BASE}.json` to fetch specific OVAL stream data (e.g., `RHEL7`, `RHEL9`).

3. **Containerization:**
   - Provide a multi-stage production-ready `Dockerfile` (using `node:20-alpine`) to run the MCP server efficiently.
   - Ensure stdout/stderr logging is handled cleanly so it does not corrupt the stdio transport channel if stdio is used inside containers.
   - Provide a `docker-compose.yml` configured for easy local testing and integration with desktop clients or external agent gateways.

4. **Code Quality & Features:**
   - Use `Zod` schemas for all tool input parameters with helpful descriptions for LLM tool selection.
   - Set default base URL to `https://access.redhat.com/hydra/rest/securitydata`.
   - Add error handling for API HTTP errors (e.g., 404, 500, network timeouts) and pass human-readable context back to the LLM.
   - Format tool output JSON cleanly so Claude receives structured, readable results.

### Expected Deliverables:
1. `package.json` with dependencies and build scripts.
2. `tsconfig.json`.
3. Complete TypeScript source code (modularized cleanly into `index.ts`, tools, and API client/types).
4. Production-ready `Dockerfile` and `docker-compose.yml`.
5. Brief setup instructions for configuring this server in Claude Desktop / MCP clients.

Please write the complete code and configuration files step-by-step.
