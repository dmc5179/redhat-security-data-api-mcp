#!/usr/bin/env node

import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { startHttpServer } from "./http.js";
import { createServer } from "./server.js";

/**
 * Transport is chosen by `--transport <stdio|http>` (or `--http`) on the
 * command line, else the MCP_TRANSPORT environment variable, else stdio.
 */
function selectedTransport(argv: string[]): string {
  if (argv.includes("--http")) return "http";
  const i = argv.indexOf("--transport");
  if (i !== -1 && argv[i + 1]) return argv[i + 1];
  const eq = argv.find((a) => a.startsWith("--transport="));
  if (eq) return eq.slice("--transport=".length);
  return process.env.MCP_TRANSPORT ?? "stdio";
}

async function main() {
  const transport = selectedTransport(process.argv.slice(2)).toLowerCase();

  if (transport === "http") {
    await startHttpServer();
    return;
  }
  if (transport !== "stdio") {
    throw new Error(`Unknown transport "${transport}" (expected "stdio" or "http")`);
  }

  await createServer().connect(new StdioServerTransport());
  console.error("Red Hat Security Data API MCP server running on stdio");
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
