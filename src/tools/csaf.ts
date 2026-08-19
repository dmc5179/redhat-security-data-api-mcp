import { z } from "zod";
import { apiGet } from "../api-client.js";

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
    .optional()
    .describe("Page number (default: 1)"),
  per_page: z
    .number()
    .optional()
    .describe("Results per page (default: 1000)"),
});

export async function searchCsaf(
  input: z.infer<typeof searchCsafSchema>,
): Promise<string> {
  const params: Record<string, string> = {};
  for (const [k, v] of Object.entries(input)) {
    if (v !== undefined) params[k] = String(v);
  }
  const data = await apiGet("/csaf.json", params);
  return JSON.stringify(data, null, 2);
}

export const getCsafDetailsSchema = z.object({
  rhsa_id: z
    .string()
    .describe("The RHSA advisory ID (e.g. RHSA-2024:1234)"),
});

export async function getCsafDetails(
  input: z.infer<typeof getCsafDetailsSchema>,
): Promise<string> {
  const data = await apiGet(`/csaf/${input.rhsa_id}.json`);
  return JSON.stringify(data, null, 2);
}
