# Building the MCP Server

## Prerequisites

- Node.js v20 or later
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

The server communicates over stdio (stdin/stdout) using the MCP protocol. It logs status messages to stderr so they don't interfere with the protocol transport.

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

Run with podman compose:

```bash
podman compose up --build
```

The `podman-compose.yml` sets `stdin_open: true` and points to the `Containerfile` so the stdio transport works inside the container.

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `REDHAT_SECURITY_API_URL` | `https://access.redhat.com/hydra/rest/securitydata` | Base URL for the Red Hat Security Data API |
