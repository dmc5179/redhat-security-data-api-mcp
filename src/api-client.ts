const BASE_URL =
  process.env.REDHAT_SECURITY_API_URL ??
  "https://access.redhat.com/hydra/rest/securitydata";

const TIMEOUT_MS = Number(process.env.REDHAT_SECURITY_API_TIMEOUT_MS ?? "30000");

/**
 * GET a path under the API base URL. Callers must pass path segments that
 * come from user input through encodeURIComponent (see apiPath).
 */
export async function apiGet(
  path: string,
  params?: Record<string, string>,
): Promise<unknown> {
  const url = new URL(`${BASE_URL}${path}`);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== "") url.searchParams.set(k, v);
    }
  }

  let res: Response;
  try {
    res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    if (err instanceof Error && err.name === "TimeoutError") {
      throw new Error(
        `Red Hat Security Data API did not respond within ${TIMEOUT_MS / 1000}s for ${url.pathname}${url.search}`,
      );
    }
    const cause = err instanceof Error && err.cause instanceof Error ? `: ${err.cause.message}` : "";
    throw new Error(
      `Could not reach the Red Hat Security Data API for ${url.pathname}${url.search}${cause}`,
    );
  }

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(
      `Red Hat Security Data API returned HTTP ${res.status} for ${url.pathname}${url.search}${body ? `: ${body.slice(0, 500)}` : ""}`,
    );
  }

  return res.json();
}

/** Build `/prefix/<id>.json` with the id percent-encoded. */
export function apiPath(prefix: string, id: string): string {
  return `${prefix}/${encodeURIComponent(id)}.json`;
}
