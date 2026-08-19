---
name: redhat-security-data
description: >
  Query and investigate Red Hat security data (CVEs, CSAF advisories, OVAL
  streams) using the Red Hat Security Data API MCP server. Guides Claude
  through multi-step security investigation workflows.
triggers:
  - red hat cve
  - red hat security
  - rhsa
  - csaf
  - oval
  - vulnerability lookup
  - security advisory
  - red hat advisory
  - is my system affected
  - cve impact
---

# Red Hat Security Data

Use the Red Hat Security Data API MCP server to investigate CVEs, CSAF
advisories, and OVAL streams. This skill teaches you when and how to
chain the six MCP tools for common security questions.

## MCP Tools Available

| Tool | Use when |
|------|----------|
| `search_cves` | Finding CVEs by date range, severity, CVSS score, package, product, CWE, or advisory |
| `get_cve_details` | Getting full details for a specific CVE (severity, CVSS, affected releases, package state, mitigation) |
| `search_csaf` | Finding CSAF advisories by date, severity, CVE, package, Bugzilla ID, or RHSA ID |
| `get_csaf_details` | Getting the full CSAF/VEX document for a specific RHSA advisory |
| `list_oval_streams` | Listing available OVAL v2 data streams by product label or date |
| `get_oval_stream` | Getting OVAL definitions for a specific product (e.g. RHEL7, RHEL9) |

## Investigation Patterns

### Pattern 1: "Is product X affected by CVE-YYYY-NNNNN?"

1. `get_cve_details` with the CVE ID
2. Check `package_state` for the product — look for "Not affected", "Will not fix", "Fix deferred", or "Affected"
3. Check `affected_release` for errata that fix the CVE on that product
4. If an errata exists, use `get_csaf_details` with the RHSA ID to get the full advisory including exact fixed versions

### Pattern 2: "What critical CVEs were published this week?"

1. `search_cves` with `severity=critical` and `created_days_ago=7`
2. For each CVE of interest, `get_cve_details` to get full impact details
3. If the user cares about a specific product, filter results by checking `affected_release` and `package_state`

### Pattern 3: "What advisories fix CVE-YYYY-NNNNN?"

1. `get_cve_details` to get the list of `affected_release` entries with their advisory links
2. `search_csaf` with `cve=CVE-YYYY-NNNNN` to find all CSAF advisories that reference the CVE
3. `get_csaf_details` for specific advisories to get the product tree, fixed package versions, and remediation guidance

### Pattern 4: "What vulnerabilities affect package X?"

1. `search_cves` with `package=<package_name>` (optionally add `severity` or `cvss3_score` filters)
2. For high-severity hits, `get_cve_details` to check whether fixes are available
3. `search_csaf` with `package=<package_name>` to find advisories that have shipped fixes

### Pattern 5: "Is RHEL 9 affected by recent high-severity CVEs?"

1. `search_cves` with `product=rhel 9`, `severity=important` (or `cvss3_score=7.0`), and a date filter
2. For each CVE, `get_cve_details` to check `package_state` for RHEL 9 specifically
3. `get_oval_stream` with `base=RHEL9` for OVAL-based vulnerability definitions if the user needs scanner-compatible data

### Pattern 6: "Give me a security summary for advisory RHSA-YYYY:NNNNN"

1. `get_csaf_details` with the RHSA ID
2. Extract from the CSAF document: title, severity, affected products (from `product_tree`), CVEs addressed, and remediation actions
3. For each CVE in the advisory, optionally `get_cve_details` for CVSS scores and mitigation details

## Domain Knowledge

### Severity levels
- **Critical**: Remote unauthenticated code execution, wormable
- **Important**: Privilege escalation, authenticated RCE, significant data exposure
- **Moderate**: Requires unlikely conditions or limited impact
- **Low**: Minimal real-world impact

### Package state values
| Value | Meaning | Action |
|-------|---------|--------|
| Not affected | Product/package is not vulnerable | Deprioritize |
| Affected | Vulnerable, no fix yet | Monitor for updates |
| Fix deferred | Fix planned for a future release | Track the target release |
| Will not fix | Red Hat will not patch this | Review mitigation, assess risk |
| New | Under investigation | Check back later |

### CSAF vs CVE vs OVAL — which endpoint to use
- **CVE endpoint**: Start here for any CVE-specific question — gives affected status, CVSS, mitigation, and links to errata
- **CSAF endpoint**: Use when you need advisory-level details — which products are fixed, exact package versions, product tree
- **OVAL endpoint**: Use for vulnerability scanner integration or when you need machine-readable vulnerability definitions for a specific RHEL version

## Output Guidelines

When presenting results to users:

- Lead with the answer: affected or not, and what to do about it
- Include CVE ID, severity, and CVSS3 score for context
- For "Fixed" CVEs, name the specific errata (RHSA) and version
- For "Not affected", state why (package not present, or Red Hat has confirmed no impact)
- When listing multiple CVEs, sort by severity (critical first) then by CVSS3 score descending
- Link to the Red Hat CVE page: `https://access.redhat.com/security/cve/<CVE_ID>`
