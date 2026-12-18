import { z } from "zod";
import { apiGet, apiPath } from "../api-client.js";
import { formatResult } from "../format.js";

export const listOvalStreamsSchema = z.object({
  label: z
    .string()
    .optional()
    .describe("Product version label to filter by (e.g. jboss-eap-8, rhel-9)"),
  after: z
    .string()
    .optional()
    .describe("Return OVAL streams modified after this date (ISO 8601, e.g. 2024-01-01)"),
});

export async function listOvalStreams(
  input: z.infer<typeof listOvalStreamsSchema>,
): Promise<string> {
  const params: Record<string, string> = {};
  for (const [k, v] of Object.entries(input)) {
    if (v !== undefined) params[k] = String(v);
  }
  const data = await apiGet("/oval/ovalstreams.json", params);
  return formatResult(data);
}

export const getOvalStreamSchema = z.object({
  base: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/, "Expected a stream base name like RHEL9")
    .describe("The OVAL stream base name (e.g. RHEL7, RHEL9)"),
});

export async function getOvalStream(
  input: z.infer<typeof getOvalStreamSchema>,
): Promise<string> {
  const data = await apiGet(apiPath("/oval/ovalstreams", input.base));
  return formatResult(data);
}
