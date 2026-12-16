# SignBento Privacy Policy vs Live MCP Tool Output Audit

Audited on `2026-12-16` against:
- **Deployed production:** Live SignBento MCP server (`https://mcp.signbento.com/mcp/openai`, `yum72/signbento` `origin/main` `5a933a50`, 48 tools) and live privacy policy (`https://signbento.com/privacy`, `signbento-site` `0e9f6ed`)
- **Reviewed candidate branches (not yet deployed):**
  - `yum72/signbento` branch `feat/mcp-directory-funnel-posthog` (47 tools on `/mcp/openai`, neutral OpenAI copy, updated `signbento_privacy_summary` and `signbento_product_overview`)
  - `signbento-site` branch `feat/product-terms-and-sample-nda` (full `/terms` Product Terms of Service, updated `/privacy` AI-assistant withholding & service-event disclosures, `/samples/sample-nda.pdf`)
- Privacy classification map (`packages/mcp/src/submission.ts` → `DECLARED_FIELD_PRIVACY`)

## Summary verdict

**Both candidate branches align the site privacy policy, Product Terms of Service, and MCP public tool summaries with actual 1.4.3 runtime behavior — deploy both candidate branches before submitting to OpenAI or Anthropic, and confirm the two remaining policy decisions below before signing OpenAI's attestations.**

## Sensitive field class mapping

| Privacy class (`submission.ts`) | Representative MCP fields | Actual runtime behavior (`065dd43e`) | Disclosed in `signbento.com/privacy`? |
|---|---|---|---|
| `PII` | `email`, `name`, `recipient_name`, `signer_name`, `sender_display`, `sender_name`, `prefill`, `field_values` | User-supplied inputs during preparation/templates/review summaries; **`signbento_get_envelope` intentionally omits recipient names & emails** (returns roles, order, states, observed timestamps); **`signbento_get_field_data` returns evidence references with `values_withheld`** rather than plaintext signed field values. | **Yes** (refined in `feat/product-terms-and-sample-nda` to distinguish preparation inputs, withheld recipient identities, and withheld signed field values) |
| `LINK` | `agreement_url`, `review_url`, `continuation_url`, `capability_link`, `capability_links`, `url`, `link` | Trusted SignBento browser navigation links and manual signing links | **Yes** |
| `CONTENT` | `preview`, `returned_content`, `snippet`, `query` | Strictly limited to copies explicitly published to workspace or enabled Templates; never private device vault | **Yes** |
| `SECRET` | `pairing_ref`, `review_token`, `slot_token`, `token` | Short-lived operational handoff/upload/approval handles; excluded from observability events (`PROHIBITED_EVENT_CLASSES`) | **Yes** |
| `DIGEST` / `METADATA` | hashes, states, counts, timestamps, IDs | Agreement states, signing order, observed timestamps, counts | **Yes** |

## OpenAI & Anthropic compliance check

| Requirement | Status | Notes |
|---|---|---|
| Categories of personal data | **Pass** | Account email/name/phone, preparation inputs, recipient metadata, signatures, synced items, workspace copies |
| Purposes of processing | **Pass** | Signing delivery, reminders, completion certificates, cross-device sync, optional AI assistant actions |
| Categories of recipients / sub-processors | **Pass** | Cloudflare, Stripe, Apple, Google, Google Drive/Dropbox pickers, PostHog (EU), email delivery, user-connected AI assistant provider |
| Retention timelines | **Pass** | Request artifacts: 7 days (Free) / 30 days (Lifetime) + 24h purge; analytics up to 1 year; Templates copies deleted when turned off/disconnected/account deleted |
| User controls & deletion | **Pass** | Settings controls, disconnect AI tool, full account deletion at `https://api.signbento.com/account/deletion` and `https://signbento.com/data-deletion` |
| Restricted data (PCI, PHI, SSNs, credentials) | **Partial / boundary-enforced** | Cards are handled exclusively by Stripe/Apple/Google, and `services/api/src/mcp/prefill.ts` blocks sensitive identity numbers and credentials on **prefill**. However, SignBento does **not** run general DLP scanning across arbitrary uploaded PDFs, template inputs, workspace files, or free text. Skills (`prepare-signature`, `use-templates`) and Terms (§7) explicitly prohibit submitting restricted data through AI connections; verify whether additional input guardrails are needed before signing OpenAI's attestation. |
| No conversation harvesting | **Pass** | SignBento never reads host chat history, memory, or unrelated uploaded files |

## Server response discrepancies (fixed in candidate branch, pending deploy)

1. **`signbento_privacy_summary` (`packages/mcp/src/tools-public.ts`):** Live production still describes drafts, signatures, and the working library as device-only; **fixed on `feat/mcp-directory-funnel-posthog`** to match production 1.4.3 encrypted account sync and `signbento.com/privacy`.
2. **`signbento_product_overview` (`packages/mcp/src/tools-public.ts`):** Live production still claims account-free local work, device-only finalization, and includes plan/launch copy on `/mcp/openai`; **fixed on `feat/mcp-directory-funnel-posthog`** to match 1.4.3 signed-in web + server-side automatic finalization and omit plans/commerce copy on `/mcp/openai`.

## Open policy decisions for Hamza / Bilal (before portal submission)

- **18+ wording vs OpenAI's 13–17 general-audience rule:** Both `app/privacy/page.tsx` and `app/terms/page.tsx` on `feat/product-terms-and-sample-nda` state 18+ for account holders/senders (legal contracting capacity). OpenAI's Plugin Guidelines ask for general-audience suitability (ages 13–17, no mature/18+ experiences); confirm this legal stance with Bilal and be ready to clarify to OpenAI review that SignBento contains no mature content.
- **Per-account MCP analytics control (OpenAI §4.3):** MCP PostHog telemetry is gated **off by default** (`ANALYTICS_MCP_EVENTS=on` required) on `feat/mcp-directory-funnel-posthog`; confirm whether to add a per-account analytics opt-out toggle before enabling it in production.
- **Restricted-data attestation scope (OpenAI §5):** Terms (§7) and all plugin skills explicitly prohibit PCI, PHI, government IDs, and authentication credentials via AI connections, and `prefill.ts` blocks sensitive IDs/credentials on prefill; confirm whether any additional server-side input guardrails are needed before signing OpenAI's attestation.
