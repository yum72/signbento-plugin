# SignBento Privacy Policy vs Live MCP Tool Output Audit

Audited on `2026-12-16` against:
- Live SignBento MCP server (`https://mcp.signbento.com/mcp/openai`, `yum72/signbento` `origin/main` `065dd43e`, 48 tools)
- Privacy classification map (`packages/mcp/src/submission.ts` → `DECLARED_FIELD_PRIVACY`)
- Live privacy policy (`https://signbento.com/privacy`, `signbento-site` `0e9f6ed`) and updated draft on branch `feat/product-terms-and-sample-nda`

## Summary verdict

**The site privacy policy aligns well with MCP read/write behavior once the updated `app/privacy/page.tsx` AI-assistant sentence is deployed, AND two server-side MCP text discrepancies + one restricted-data boundary nuance must be tracked honestly before OpenAI submission.**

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

## Open discrepancies to fix in `yum72/signbento` server responses

1. **`signbento_privacy_summary` (`packages/mcp/src/tools-public.ts:721–749`):** Currently describes drafts, signatures, and the working library as device-only, which contradicts production 1.4.3 automatic account sync (accurately disclosed in `signbento.com/privacy`). Update the tool response to match `signbento.com/privacy`.
2. **`signbento_product_overview` (`packages/mcp/src/tools-public.ts`):** Currently claims account-free local work and device-only finalization, whereas production web requires sign-in and 1.4.3 supports server-side automatic finalization (`DEV-048`, with device fallback for very large files). Update the tool response to match production 1.4.3.

## Open policy decision for Hamza / Bilal

- **18+ wording vs OpenAI's 13–17 general-audience rule:** `app/privacy/page.tsx` states *"SignBento is for people aged 18 and over"* while `app/terms/page.tsx` explains legal contracting capacity (typically 18+ for account holders/senders). OpenAI's Plugin Guidelines ask for general-audience suitability (ages 13–17, no mature/18+ experiences). Reconcile the Privacy wording with Terms (or confirm legal stance with Bilal) and keep ready to explain to OpenAI review that SignBento has no mature content.
