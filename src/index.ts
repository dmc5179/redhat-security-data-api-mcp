#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import {
  searchCsafSchema,
  searchCsaf,
  getCsafDetailsSchema,
  getCsafDetails,
} from "./tools/csaf.js";
import {
  searchCvesSchema,
  searchCves,
  getCveDetailsSchema,
  getCveDetails,
} from "./tools/cve.js";
import {
  listOvalStreamsSchema,
  listOvalStreams,
  getOvalStreamSchema,
  getOvalStream,
} from "./tools/oval.js";

const server = new McpServer({
  name: "redhat-security-data",
  version: "1.0.0",
});

function toolHandler(fn: (input: Record<string, unknown>) => Promise<string>) {
  return async (input: Record<string, unknown>) => {
    try {
      const text = await fn(input);
      return { content: [{ type: "text" as const, text }] };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return { content: [{ type: "text" as const, text: `Error: ${message}` }], isError: true };
    }
  };
}

server.tool(
  "search_csaf",
  "Search Red Hat CSAF advisory documents by date, severity, CVE, package, Bugzilla ID, or RHSA ID. Returns a paginated list of advisory summaries.",
  searchCsafSchema.shape,
  toolHandler(searchCsaf as (input: Record<string, unknown>) => Promise<string>),
);

server.tool(
  "get_csaf_details",
  "Retrieve the full CSAF document for a specific Red Hat Security Advisory (RHSA) by its ID.",
  getCsafDetailsSchema.shape,
  toolHandler(getCsafDetails as (input: Record<string, unknown>) => Promise<string>),
);

server.tool(
  "search_cves",
  "Search Red Hat CVEs by date, severity, CVSSv3 score, CWE, package, product, advisory, or Bugzilla ID. Returns a paginated list of CVE summaries.",
  searchCvesSchema.shape,
  toolHandler(searchCves as (input: Record<string, unknown>) => Promise<string>),
);

server.tool(
  "get_cve_details",
  "Retrieve full details for a specific CVE including severity, CVSS scores, affected releases, package state, mitigations, and references.",
  getCveDetailsSchema.shape,
  toolHandler(getCveDetails as (input: Record<string, unknown>) => Promise<string>),
);

server.tool(
  "list_oval_streams",
  "List available Red Hat OVAL v2 stream files, optionally filtered by product label or modification date.",
  listOvalStreamsSchema.shape,
  toolHandler(listOvalStreams as (input: Record<string, unknown>) => Promise<string>),
);

server.tool(
  "get_oval_stream",
  "Retrieve OVAL stream data for a specific Red Hat product by base name (e.g. RHEL7, RHEL9).",
  getOvalStreamSchema.shape,
  toolHandler(getOvalStream as (input: Record<string, unknown>) => Promise<string>),
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Red Hat Security Data API MCP server running on stdio");
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
