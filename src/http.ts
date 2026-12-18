import type { Request, Response } from "express";
import { createMcpExpressApp } from "@modelcontextprotocol/sdk/server/express.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";

import { createServer } from "./server.js";

const LOCALHOST_NAMES = ["127.0.0.1", "localhost", "::1"];

function jsonRpcError(res: Response, status: number, message: string) {
  res.status(status).json({
    jsonrpc: "2.0",
    error: { code: -32000, message },
    id: null,
  });
}

/**
 * Serve MCP over Streamable HTTP at POST /mcp, in stateless mode: each request
 * gets a fresh server and transport, so one process serves any number of
 * clients without session bookkeeping. This works because every tool is a
 * plain read-only API call with no per-client state.
 *
 * Environment:
 *   MCP_HOST           bind address (default 127.0.0.1)
 *   MCP_PORT           port (default 3000)
 *   MCP_ALLOWED_HOSTS  comma-separated Host header names to accept. Defaults
 *                      to localhost names when MCP_HOST is a loopback address.
 *                      Set it when binding 0.0.0.0 (for example in a
 *                      container) to keep DNS rebinding protection.
 */
export async function startHttpServer(): Promise<void> {
  const host = process.env.MCP_HOST ?? "127.0.0.1";
  const port = Number(process.env.MCP_PORT ?? "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid MCP_PORT "${process.env.MCP_PORT}"`);
  }

  const allowedHosts = process.env.MCP_ALLOWED_HOSTS?.split(",")
    .map((h) => h.trim())
    .filter(Boolean)
    .map((h) => (h.includes(":") && !h.startsWith("[") ? `[${h}]` : h));

  // createMcpExpressApp parses JSON bodies and, for loopback binds or when
  // allowedHosts is given, rejects requests whose Host header isn't allowed.
  const app = createMcpExpressApp({ host, allowedHosts });

  if (!allowedHosts?.length && !LOCALHOST_NAMES.includes(host)) {
    console.error(
      `Warning: listening on ${host} without MCP_ALLOWED_HOSTS; Host header validation is off`,
    );
  }

  app.get("/healthz", (_req: Request, res: Response) => {
    res.json({ status: "ok" });
  });

  app.post("/mcp", async (req: Request, res: Response) => {
    const server = createServer();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });
    res.on("close", () => {
      void transport.close();
      void server.close();
    });
    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (err) {
      console.error("Error handling MCP request:", err);
      if (!res.headersSent) jsonRpcError(res, 500, "Internal server error");
    }
  });

  // Stateless mode has no server-initiated stream or session to delete.
  const methodNotAllowed = (_req: Request, res: Response) => {
    res.setHeader("Allow", "POST");
    jsonRpcError(res, 405, "Method not allowed.");
  };
  app.get("/mcp", methodNotAllowed);
  app.delete("/mcp", methodNotAllowed);

  await new Promise<void>((resolve, reject) => {
    const httpServer = app.listen(port, host, () => resolve());
    httpServer.on("error", reject);

    const shutdown = () => {
      console.error("Shutting down HTTP server");
      httpServer.close(() => process.exit(0));
      setTimeout(() => process.exit(0), 5000).unref();
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  });

  console.error(
    `Red Hat Security Data API MCP server listening on http://${host.includes(":") ? `[${host}]` : host}:${port}/mcp`,
  );
}
