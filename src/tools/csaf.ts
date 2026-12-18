import { z } from "zod";
import { apiGet, apiPath } from "../api-client.js";
import { formatResult } from "../format.js";

export const searchCsafSchema = z.object({
  before: z
    .string()
    .optional()
    .describe("Return CSAF documents before this date (ISO 8601, e.g. 2024-03-01)"),
  after: z
    .string()
    .optional()
    .describe("Return CSAF documents after this date (ISO 8601, e.g. 2024-01-01)"),
  rhsa_ids: z
    .string()
    .optional()
    .describe("Comma-separated RHSA IDs (e.g. RHSA-2024:1234,RHSA-2024:5678)"),
  bug: z
    .string()
    .optional()
    .describe("Comma-separated Bugzilla IDs (e.g. 1326598,1084875)"),
  cve: z
    .string()
    .optional()
    .describe("Comma-separated CVE IDs (e.g. CVE-2024-0001,CVE-2024-0002)"),
  severity: z
    .string()
    .optional()
    .describe("Severity level: low, moderate, important, or critical"),
  package: z
    .string()
    .optional()
    .describe("Package name to filter by (e.g. kernel, thunderbird)"),
  created_days_ago: z
    .number()
    .optional()
    .describe("Return CSAF documents created within this many days"),
  page: z
    .number()
    .int()
    .min(1)
    .optional()
    .describe("Page number, starting at 1 (default: 1)"),
  per_page: z
    .number()
    .int()
    .min(1)
    .max(1000)
    .default(10)
    .describe("Results per page (default: 10, max 1000). Summaries list every released package, so one can be tens of KB; keep this small and page with `page`."),
});

export async function searchCsaf(
  input: z.infer<typeof searchCsafSchema>,
): Promise<string> {
  const params: Record<string, string> = {};
  for (const [k, v] of Object.entries(input)) {
    if (v !== undefined) params[k] = String(v);
  }
  const data = await apiGet("/csaf.json", params);
  return formatResult(data);
}

export const getCsafDetailsSchema = z.object({
  rhsa_id: z
    .string()
    .trim()
    .regex(/^RH[SBE]A-\d{4}:\d{4,7}$/i, "Expected an advisory ID like RHSA-2024:1234")
    .describe("The RHSA advisory ID (e.g. RHSA-2024:1234)"),
});

export async function getCsafDetails(
  input: z.infer<typeof getCsafDetailsSchema>,
): Promise<string> {
  const data = await apiGet(apiPath("/csaf", input.rhsa_id));
  return formatResult(data);
}
