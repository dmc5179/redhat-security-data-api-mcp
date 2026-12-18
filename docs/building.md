# Building the MCP Server

## Prerequisites

- Node.js v22 or later
- npm

## Install Dependencies

```bash
npm install
```

## Build

```bash
npm run build
```

This compiles TypeScript from `src/` into `dist/`.

## Run Locally

```bash
npm start
```

By default the server communicates over stdio (stdin/stdout) using the MCP protocol, so each MCP client starts its own copy. It logs status messages to stderr so they don't interfere with the protocol transport.

### HTTP mode (one shared instance)

To run a single long-lived instance that many clients connect to (for example every Claude Code session), use the Streamable HTTP transport:

```bash
npm start -- --transport http
# or: MCP_TRANSPORT=http npm start
```

The MCP endpoint is `http://127.0.0.1:3000/mcp` (`POST` only). `GET /healthz` returns `{"status":"ok"}`.

The server runs in stateless mode: every request gets a fresh MCP server instance, so there are no sessions to track or expire. That fits this server because all six tools are read-only API calls with no per-client state.

The server has no authentication. Keep it bound to loopback (the default) or behind a trusted network boundary. When it listens on a loopback address, it rejects requests whose `Host` header isn't `localhost`, `127.0.0.1` or `[::1]` (DNS rebinding protection). If you bind `0.0.0.0`, set `MCP_ALLOWED_HOSTS` to keep that protection.

## Development Mode

Watch for changes and recompile automatically:

```bash
npm run dev
```

## Container

Build the container image using the build script:

```bash
./build.sh
```

Or manually with podman:

```bash
podman build -t redhat-security-data-mcp -f Containerfile .
```

Run one shared HTTP instance with podman compose:

```bash
podman compose up -d --build
curl -s http://localhost:3000/healthz
```

`podman-compose.yml` starts the container with `--transport http`, binds `0.0.0.0` inside the container, publishes the port only on the host's `127.0.0.1:3000`, and sets `MCP_ALLOWED_HOSTS=localhost,127.0.0.1`.

### Run as a systemd service (Quadlet)

To keep the shared instance running across logouts and reboots, use the rootless Quadlet unit in `deploy/` instead of compose. It uses the same settings as `podman-compose.yml` and needs the image built locally first:

```bash
./build.sh
mkdir -p ~/.config/containers/systemd
cp deploy/redhat-security-data-mcp.container ~/.config/containers/systemd/
systemctl --user daemon-reload
systemctl --user start redhat-security-data-mcp
loginctl enable-linger "$USER"     # start at boot without logging in
curl -s http://localhost:3000/healthz
```

systemd restarts the container if it exits. After code changes, rebuild with `./build.sh` and run `systemctl --user restart redhat-security-data-mcp`. Logs: `journalctl --user -u redhat-security-data-mcp`.

The image's default entrypoint still uses stdio, so `podman run -i --rm redhat-security-data-mcp` keeps working for per-session use.

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `REDHAT_SECURITY_API_URL` | `https://access.redhat.com/hydra/rest/securitydata` | Base URL for the Red Hat Security Data API |
| `REDHAT_SECURITY_API_TIMEOUT_MS` | `30000` | Timeout in milliseconds for each Red Hat API request |
| `MCP_MAX_OUTPUT_CHARS` | `100000` | Tool output longer than this many characters (about 25K tokens) is shortened (whole list items are kept, so JSON stays valid) with a note telling the model to narrow the query. `0` disables the cap |
| `MCP_TRANSPORT` | `stdio` | `stdio` or `http`. The `--transport <stdio\|http>` and `--http` command-line flags take precedence |
| `MCP_HOST` | `127.0.0.1` | HTTP mode: address to bind |
| `MCP_PORT` | `3000` | HTTP mode: port to listen on |
| `MCP_ALLOWED_HOSTS` | localhost names when `MCP_HOST` is loopback, else unset | HTTP mode: comma-separated `Host` header names to accept (DNS rebinding protection). Set it when binding `0.0.0.0` |
