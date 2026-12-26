# Kurzly MCP Plugin

Connect compatible AI clients (Claude, ChatGPT, Cursor, Antigravity, Gemini CLI, LobeHub) to your [Kurzly](https://kurzly.net) case workspace using scoped OAuth 2.1 (`PKCE S256`, DCR, CIMD).

- **Remote MCP URL:** `https://kurzly.net/api/mcp`
- **Setup guide & docs:** https://kurzly.net/mcp
- **Privacy Policy:** https://kurzly.net/privacy
- **Terms of Service:** https://kurzly.net/terms
- **Operator:** LegAI Assistant, Inc. (`support@kurzly.net`)

## Capabilities (14 tools, 4 OAuth scopes)

| Scope | Default | Tools |
| --- | --- | --- |
| *(authenticated)* | n/a | `ping` |
| `cases:read` | On | `whoami_cases_summary`, `list_my_cases`, `get_case_overview`, `list_case_timeline`, `get_case_brief`, `get_lawyer_share_link` |
| `evidence:read` | On | `search_case_evidence`, `get_evidence_item`, `get_evidence_excerpt` |
| `evidence:stage_upload` | Opt-in | `stage_evidence_upload` (24h human-reviewed staging; does not add evidence directly) |
| `artifacts:write` | Opt-in | `upsert_case_summary`, `upsert_timeline_events`, `upsert_lawyer_brief` (draft only; final briefs protected) |

## Disclaimer

Kurzly is not a law firm and does not provide legal advice or predict case outcomes. AI outputs are drafts for review. Consult a licensed attorney in your jurisdiction for legal advice.
