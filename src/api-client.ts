const BASE_URL =
  process.env.REDHAT_SECURITY_API_URL ??
  "https://access.redhat.com/hydra/rest/securitydata";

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

  const res = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(
      `Red Hat Security Data API returned HTTP ${res.status} for ${url.pathname}${url.search}${body ? `: ${body.slice(0, 500)}` : ""}`,
    );
  }

  return res.json();
}
