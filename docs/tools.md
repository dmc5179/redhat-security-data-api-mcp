# Available Tools

This MCP server exposes six tools that wrap the [Red Hat Security Data API](https://access.redhat.com/hydra/rest/securitydata).

## CSAF Tools

### `search_csaf`

Search and list CSAF (Common Security Advisory Framework) documents.

| Parameter | Type | Description |
| --- | --- | --- |
| `before` | string | CSAF documents before this date (ISO 8601) |
| `after` | string | CSAF documents after this date (ISO 8601) |
| `rhsa_ids` | string | Comma-separated RHSA IDs |
| `bug` | string | Comma-separated Bugzilla IDs |
| `cve` | string | Comma-separated CVE IDs |
| `severity` | string | low, moderate, important, or critical |
| `package` | string | Package name (e.g. kernel) |
| `created_days_ago` | number | Documents created within N days |
| `page` | number | Page number (default: 1) |
| `per_page` | number | Results per page (default: 10, max 1000; summaries list every released package, so one can be tens of KB) |

### `get_csaf_details`

Retrieve the full CSAF document for a specific advisory.

| Parameter | Type | Description |
| --- | --- | --- |
| `rhsa_id` | string | The advisory ID, format `RHSA-YYYY:NNNN` (e.g. RHSA-2024:1234) |

## CVE Tools

### `search_cves`

Search CVEs with filters.

| Parameter | Type | Description |
| --- | --- | --- |
| `before` | string | CVEs before this date (ISO 8601) |
| `after` | string | CVEs after this date (ISO 8601) |
| `ids` | string | Comma-separated CVE IDs |
| `bug` | string | Comma-separated Bugzilla IDs |
| `advisory` | string | Comma-separated advisory IDs |
| `severity` | string | low, moderate, important, or critical |
| `package` | string | Package name |
| `product` | string | Product name (supports regex) |
| `cwe` | string | Comma-separated CWE IDs |
| `cvss_score` | number | Minimum CVSSv2 score |
| `cvss3_score` | number | Minimum CVSSv3 score |
| `include_package_state` | boolean | Include package state info |
| `created_days_ago` | number | CVEs created within N days |
| `page` | number | Page number (default: 1) |
| `per_page` | number | Results per page (default: 100, max 1000) |

### `get_cve_details`

Retrieve full details for a specific CVE.

| Parameter | Type | Description |
| --- | --- | --- |
| `cve_id` | string | The CVE ID, format `CVE-YYYY-NNNN` (e.g. CVE-2024-1234) |

## OVAL Tools

### `list_oval_streams`

List available OVAL v2 stream files.

| Parameter | Type | Description |
| --- | --- | --- |
| `label` | string | Product version label (e.g. jboss-eap-8) |
| `after` | string | Streams modified after this date (ISO 8601) |

### `get_oval_stream`

Retrieve OVAL stream data for a specific product.

| Parameter | Type | Description |
| --- | --- | --- |
| `base` | string | OVAL stream base name (e.g. RHEL7, RHEL9) |

## Output limits

Tool output longer than `MCP_MAX_OUTPUT_CHARS` (default 100,000 characters, about 25K tokens) is shortened, with a note asking the model to narrow the query. For list results the tool returns as many complete items as fit, so the JSON stays valid. Output is compact JSON (not pretty-printed) to save tokens. Use filters, a smaller `per_page`, and `page` to stay under it.
