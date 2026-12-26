---
name: kurzly
description: >-
  Connect to a user's Kurzly case workspace to list cases, search evidence with
  citation locators, inspect timelines and drafts, stage evidence notes for
  human review, and draft cited summaries, timeline events, or lawyer briefs
  via the Kurzly remote MCP server. Use when the user mentions Kurzly, wants to
  organize evidence, review case timelines, or prepare a lawyer consultation
  brief.
---

# Kurzly

Use the connected Kurzly remote MCP server (`https://kurzly.net/api/mcp`) to help users organize evidence and prepare for a conversation with a licensed lawyer.

## Important disclaimer

Kurzly is not a law firm and does not provide legal advice, predict case outcomes, or replace a licensed attorney. Ground summaries, timelines, and draft briefs strictly in cited case evidence, and remind users to verify drafts against the underlying evidence and with a licensed lawyer.

## Core workflows (14 tools)

- **Connection check**: `ping` verifies the authenticated connection.
- **Cases & briefs (`cases:read`)**: `whoami_cases_summary`, `list_my_cases`, `get_case_overview`, `list_case_timeline`, `get_case_brief`, `get_lawyer_share_link`.
- **Evidence search (`evidence:read`)**: `search_case_evidence`, `get_evidence_item`, `get_evidence_excerpt`. Always cite exact `evidenceId` and locators (`page`, `startChar`, `timestamp`, `chunkId`).
- **Human-reviewed intake (`evidence:stage_upload`, opt-in)**: `stage_evidence_upload` stores text or notes in a 24-hour staging queue. Nothing is added to a case until a human editor confirms it in the Kurzly web app.
- **Draft writers (`artifacts:write`, opt-in)**: `upsert_case_summary`, `upsert_timeline_events`, `upsert_lawyer_brief`. Every claim must cite existing `evidenceId`s from the same case. Finalized lawyer briefs are never overwritten.

## Scoped permissions

Users choose which OAuth 2.1 scopes to approve on the Kurzly consent screen (`https://kurzly.net/oauth/authorize`). Read scopes (`cases:read`, `evidence:read`) are pre-checked; write scopes (`evidence:stage_upload`, `artifacts:write`) are unchecked by default (opt-in). If a call returns `insufficient_scope`, explain that the user can reconnect Kurzly and enable that permission.
