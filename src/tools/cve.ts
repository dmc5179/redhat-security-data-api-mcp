import { z } from "zod";
import { apiGet } from "../api-client.js";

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
    .describe("Minimum CVSSv2 score (e.g. 7.0)"),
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
    .optional()
    .describe("Page number (default: 1)"),
  per_page: z
    .number()
    .optional()
    .describe("Results per page (default: 1000)"),
});

export async function searchCves(
  input: z.infer<typeof searchCvesSchema>,
): Promise<string> {
  const params: Record<string, string> = {};
  for (const [k, v] of Object.entries(input)) {
    if (v !== undefined) params[k] = String(v);
  }
  const data = await apiGet("/cve.json", params);
  return JSON.stringify(data, null, 2);
}

export const getCveDetailsSchema = z.object({
  cve_id: z
    .string()
    .describe("The CVE ID (e.g. CVE-2024-1234)"),
});

export async function getCveDetails(
  input: z.infer<typeof getCveDetailsSchema>,
): Promise<string> {
  const data = await apiGet(`/cve/${input.cve_id}.json`);
  return JSON.stringify(data, null, 2);
}
