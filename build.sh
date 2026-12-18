#!/usr/bin/env bash
set -euo pipefail

IMAGE_NAME="${IMAGE_NAME:-redhat-security-data-mcp}"
IMAGE_TAG="${IMAGE_TAG:-latest}"

echo "Building ${IMAGE_NAME}:${IMAGE_TAG} ..."
podman build --squash-all -t "${IMAGE_NAME}:${IMAGE_TAG}" -f Containerfile .

echo "Done. Run with:"
echo "  podman run -i --rm ${IMAGE_NAME}:${IMAGE_TAG}"
echo "Or over HTTP (one shared instance at http://localhost:3000/mcp):"
echo "  podman run -d --rm -p 127.0.0.1:3000:3000 -e MCP_HOST=0.0.0.0 -e MCP_ALLOWED_HOSTS=localhost,127.0.0.1 ${IMAGE_NAME}:${IMAGE_TAG} --transport http"
echo "Or with compose (HTTP):"
echo "  podman compose up"
