import { z } from "zod";
import { apiGet, apiPath } from "../api-client.js";
import { formatResult } from "../format.js";

export const searchCvesSchema = z.object({
  before: z
    .string()
    .optional()
    .describe("Return CVEs before this date (ISO 8601, e.g. 2024-03-01)"),
  after: z
    .string()
    .optional()
    .describe("Return CVEs after this date (ISO 8601, e.g. 2024-01-01)"),
  ids: z
    .string()
    .optional()
    .describe("Comma-separated CVE IDs (e.g. CVE-2024-0001,CVE-2024-0002)"),
  bug: z
    .string()
    .optional()
    .describe("Comma-separated Bugzilla IDs (e.g. 1326598,1084875)"),
  advisory: z
    .string()
    .optional()
    .describe("Comma-separated advisory IDs (e.g. RHSA-2024:0614)"),
  severity: z
    .string()
    .optional()
    .describe("Severity level: low, moderate, important, or critical"),
  package: z
    .string()
    .optional()
    .describe("Package name to filter by (e.g. kernel, openssl)"),
  product: z
    .string()
    .optional()
    .describe("Product name filter (supports Perl-compatible regex, e.g. 'linux 7', 'openstack')"),
  cwe: z
    .string()
    .optional()
    .describe("Comma-separated CWE IDs (e.g. 295,300)"),
  cvss_score: z
    .number()
    .optional()
    .describe("Minimum CVSSv2 score (e.g. 7.0). Newer CVEs usually have only CVSSv3 scores; prefer cvss3_score"),
  cvss3_score: z
    .number()
    .optional()
    .describe("Minimum CVSSv3 score (e.g. 7.0)"),
  include_package_state: z
    .boolean()
    .optional()
    .describe("Include package_state information in results"),
  created_days_ago: z
    .number()
    .optional()
    .describe("Return CVEs created within this many days"),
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
    .default(100)
    .describe("Results per page (default: 100, max 1000). Page with `page` rather than raising this."),
});

export async function searchCves(
  input: z.infer<typeof searchCvesSchema>,
): Promise<string> {
  const params: Record<string, string> = {};
  for (const [k, v] of Object.entries(input)) {
    if (v !== undefined) params[k] = String(v);
  }
  const data = await apiGet("/cve.json", params);
  return formatResult(data);
}

export const getCveDetailsSchema = z.object({
  cve_id: z
    .string()
    .trim()
    .regex(/^CVE-\d{4}-\d{4,}$/i, "Expected a CVE ID like CVE-2024-1234")
    .describe("The CVE ID (e.g. CVE-2024-1234)"),
});

export async function getCveDetails(
  input: z.infer<typeof getCveDetailsSchema>,
): Promise<string> {
  const data = await apiGet(apiPath("/cve", input.cve_id));
  return formatResult(data);
}
