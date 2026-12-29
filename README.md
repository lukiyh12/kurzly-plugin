# Kurzly MCP Plugin

[![Kurzly MCP connector on Glama](https://glama.ai/mcp/connectors/net.kurzly/kurzly/badges/score.svg)](https://glama.ai/mcp/connectors/net.kurzly/kurzly)

Connect a compatible AI assistant to your [Kurzly](https://kurzly.net) case workspace. Kurzly gives you an evidence vault for case records, a chronological timeline, flags for possible discrepancies, and drafts that cite the underlying evidence. You can send a lawyer a free, read-only link to your brief without giving them access to edit your case. See a fictional U.S. security deposit dispute in the [sample lawyer brief](https://kurzly.net/demo/brief).

- **Remote MCP URL:** `https://kurzly.net/api/mcp`
- **Transport:** Streamable HTTP
- **Authentication:** OAuth 2.1 with PKCE (`S256`), Dynamic Client Registration (DCR), and Client ID Metadata Documents (CIMD)
- **Setup guide:** [Connect Kurzly to an MCP client](https://kurzly.net/mcp)
- **Operator and support:** LegAI Assistant, Inc. (`support@kurzly.net`)

## Pricing

| Plan | Monthly price (USD) |
| --- | ---: |
| Free | $0 |
| Lite | $5 |
| Standard | $15 |
| Pro | $49 |

All four plans include unlimited cases, evidence, and collaborators, plus free read-only lawyer brief sharing. AI usage limits vary by plan. See [current pricing and plan limits](https://kurzly.net/pricing).

## MCP directory listings

- [Official MCP Registry: `net.kurzly/kurzly`](https://registry.modelcontextprotocol.io/v0.1/servers?search=net.kurzly%2Fkurzly)
- [Glama](https://glama.ai/mcp/connectors/net.kurzly/kurzly)
- [LobeHub](https://lobehub.com/mcp/kurzly)
- [mcpservers.org](https://mcpservers.org/servers/lukiyh12/kurzly-plugin)

## Quick install

### Claude Code

```bash
claude mcp add --transport http kurzly https://kurzly.net/api/mcp
```

In Claude Code, run `/mcp`, select `kurzly`, and sign in through your browser.

### Cursor

Add the following to `.cursor/mcp.json` in your project or `~/.cursor/mcp.json` for all projects. If the file already has an `mcpServers` object, merge the `kurzly` entry into it.

```json
{
  "mcpServers": {
    "kurzly": {
      "url": "https://kurzly.net/api/mcp"
    }
  }
}
```

Open Cursor's MCP settings and follow the OAuth sign-in prompt for `kurzly`.

### Antigravity

```bash
agy plugin install https://github.com/lukiyh12/kurzly-plugin
```

Open MCP Servers in Antigravity and sign in to `kurzly`. For manual setup, use the `mcpServers.kurzly` entry in [`mcp_config.json`](mcp_config.json), which uses `serverUrl`.

### Gemini CLI

```bash
gemini extensions install https://github.com/lukiyh12/kurzly-gemini-extension
```

In Gemini CLI, run `/mcp auth kurzly` to sign in.

### Other Streamable HTTP clients

Add a custom MCP server with these settings:

| Setting | Value |
| --- | --- |
| Name | `kurzly` |
| URL | `https://kurzly.net/api/mcp` |
| Transport | Streamable HTTP, not stdio or legacy SSE |
| Authentication | OAuth 2.1 with MCP OAuth discovery; no API key or pasted token |

Sign in to Kurzly and review the permissions shown on the consent screen. Grant only what you need.

## Capabilities: 14 tools and 4 OAuth scopes

| OAuth scope | Consent default | Tools | What the client can do |
| --- | --- | --- | --- |
| None beyond authentication | Not applicable | `ping` | Check the authenticated connection. |
| `cases:read` | Preselected | `whoami_cases_summary`, `list_my_cases`, `get_case_overview`, `list_case_timeline`, `get_case_brief`, `get_lawyer_share_link` | Read cases you can access, their timelines and briefs, and the status of an existing read-only share. The share URL is returned only to callers with case edit access. |
| `evidence:read` | Preselected | `search_case_evidence`, `get_evidence_item`, `get_evidence_excerpt` | Search and read case evidence, including excerpts with citation locators such as a page, text offset, or timestamp. |
| `evidence:stage_upload` | Opt-in | `stage_evidence_upload` | Stage extracted text or notes for 24 hours. Nothing is added to a case until a human editor confirms it in the Kurzly web app. |
| `artifacts:write` | Opt-in | `upsert_case_summary`, `upsert_timeline_events`, `upsert_lawyer_brief` | Write cited case summaries, timeline events, and draft lawyer briefs using evidence IDs from the same case. The brief writer updates drafts only and cannot overwrite a finalized lawyer brief. |

If a tool returns `insufficient_scope`, reconnect and approve the relevant permission only if you want the client to have it.

## Example prompts for U.S. matters

1. “In my California security deposit case, find the landlord's itemized deductions and quote the relevant lines with page numbers and evidence IDs.”
2. “Show me a chronological timeline for my Texas wage dispute from the timecards and pay stubs. Cite each source and flag dates or hours that disagree.”
3. “Draft a brief for a consultation about my Illinois used-car dispute. Cite the purchase agreement, repair invoices, and dealer emails, and separate documented facts from questions for counsel.” Saving the draft in Kurzly requires `artifacts:write`.
4. “Stage my note about the delivery date in my New York small claims case for me to review. Label it as my recollection, not a verified fact.” Staging requires `evidence:stage_upload`.

## Privacy, privilege, and legal limits

In [*United States v. Heppner*](https://scholar.google.ca/scholar_case?case=14510865396992864515) (S.D.N.Y., February 2026), the court found that the defendant's independently generated Claude materials were not protected by attorney-client privilege or the work-product doctrine. That ruling turned on the facts of the case. Using Kurzly or another AI tool is not itself a confidential communication with your lawyer, and sharing an AI draft with counsel later does not automatically make it privileged. Ask a licensed lawyer before entering sensitive facts, especially about a criminal matter or active investigation.

Kurzly does not use case data to train or fine-tune AI models. Its Zero Data Retention (ZDR) requirement applies to text requests routed through OpenRouter, not to the case files you store in Kurzly or to a connected AI client. If you grant a client OAuth access, the data it receives is subject to that client's own privacy and retention terms. Neither no-training terms nor ZDR creates legal privilege. See the [Privacy Policy](https://kurzly.net/privacy) and [Terms of Service](https://kurzly.net/terms).

**Kurzly is not a law firm. It does not provide legal advice, predict case outcomes, or replace a licensed attorney.** Verify any AI draft or discrepancy flag against the original evidence before relying on or sharing it.

## More resources

- [Guides for preparing a case](https://kurzly.net/learn)
- [Verify the integrity of sealed evidence](https://kurzly.net/verify)
- [Compare case preparation tools](https://kurzly.net/compare)
- [U.S. security deposit deadline tool](https://kurzly.net/tools/security-deposit-deadline)

## Validate manifests

From the repository root, run `node scripts/validate-manifests.mjs`. No dependencies are needed. GitHub Actions runs the same check on pushes and pull requests.
