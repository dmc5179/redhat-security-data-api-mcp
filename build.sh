#!/usr/bin/env bash
set -euo pipefail

IMAGE_NAME="${IMAGE_NAME:-redhat-security-data-mcp}"
IMAGE_TAG="${IMAGE_TAG:-latest}"

echo "Building ${IMAGE_NAME}:${IMAGE_TAG} ..."
podman build --squash-all -t "${IMAGE_NAME}:${IMAGE_TAG}" -f Containerfile .

echo "Done. Run with:"
echo "  podman run -i --rm ${IMAGE_NAME}:${IMAGE_TAG}"
echo "Or with compose:"
echo "  podman compose up"
