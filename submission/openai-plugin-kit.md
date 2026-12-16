# OpenAI Universal Plugin Submission Kit (ChatGPT + Codex)

Portal: `https://platform.openai.com/plugins` → **Upload new or existing plugin**

> One universal directory serves both **ChatGPT** and **Codex**. OpenAI does not offer a Codex-only listing for remote MCP plugins.

## Pre-flight blockers (complete before uploading for review)

### 1. Server-side MCP fixes in `yum72/signbento` (flagged by review)
Before running OpenAI's final tool scan and review, ship a small backend cleanup on `yum72/signbento`:
- **Remove remaining plan promotion from `/mcp/openai`:**
  - Live `signbento_how_to` (`packages/mcp/src/tools-public.ts:373`) currently suggests Free users upgrade to Lifetime when workspace storage is full — remove upgrade suggestions from the OpenAI projection.
  - Live `signbento_plan_comparison` and `signbento_product_overview` expose Free vs Lifetime plan comparisons, credit allowances, monthly benefits, and launch-buyer distinctions — strip promotional/comparison copy from the OpenAI projection (keeping only operational capability/entitlement facts needed to execute the user's task). If any tool is removed from `/mcp/openai`, regenerate `submission/openai-annotation-justifications.md` and update the tool count.
- **Document upload-slot Bearer auth in `signbento_how_to` & tool description:**
  - `PUT` to `upload_slot.url` requires `Authorization: Bearer <upload_slot.slot_token>` alongside `Content-Type` (missing header returns `OP_NOT_FOUND`). Already fixed in our `prepare-signature` skill; update the server's `signbento_how_to` and `signbento_begin_document_handoff` description to match.
- **Reconcile `signbento_privacy_summary` & `signbento_product_overview`:**
  - Update outdated lines claiming device-only library/drafts/signatures, account-free local web work, and device-only finalization so they accurately reflect 1.4.3 automatic account sync and server-side automatic finalization (`DEV-048`).
- **Note on `analytics.read` scope:** `signbento_get_analytics` requires `analytics.read`, which is absent from the default `scopes_supported` returned by `/.well-known/oauth-protected-resource/mcp/openai`. Either test explicit step-up authorization or document/withhold it cleanly under default grants.

### 2. OpenAI Platform organization & business verification
- Use an OpenAI organization with **global (non-EU) data residency** (EU-residency projects cannot submit MCP plugins).
- Ensure your user is an Organization Owner or has `api.apps.write` (**Apps Management Write**).
- Complete **INSTADYN LLC** business verification in `https://platform.openai.com/settings/organization/general` before submitting (unverified names are rejected).

### 3. Deploy `signbento-site` Terms, Privacy polish & sample NDA PDF
- Review and merge the `signbento-site` branch (`feat/product-terms-and-sample-nda`) containing:
  - Full Product Terms of Service at `https://signbento.com/terms`
  - Reconciled AI assistant disclosure in `https://signbento.com/privacy`
  - Public synthetic sample NDA at `https://signbento.com/samples/sample-nda.pdf`
- Verify HTTP `200` on all three live URLs.

### 4. Seed the synthetic reviewer account & solve reviewer login
- Follow `submission/reviewer-account-guide.md` so the reviewer account has `Sample Service Agreement` (waiting on a signer), a completed agreement, a saved template, and a published workspace copy.
- Resolve OpenAI's immediately-usable credential requirement (see `submission/reviewer-account-guide.md` regarding `DEV-025` code-entry + Turnstile vs direct reviewer login).

### 5. Record the demo walkthrough video (`review.demo_recording_url`)
- Run all 8 test cases (5 positive + 3 negative) on **both ChatGPT and Codex**, verifying the prepared NDA review screen and field placement first.
- Record a short walkthrough showing SignBento working across both surfaces:
  1. Unauthenticated overview (`"What can SignBento do?"`)
  2. Preparing the sample NDA for Ada Example and showing SignBento's `review_url` (emphasize nothing sends until approved in SignBento)
  3. Listing waiting agreements (`"Which of my agreements are waiting on someone?"`)
  4. Checking status and outstanding signer role on `Sample Service Agreement` (with `agreement_url`)
  5. Negative guardrails (refusing to send without approval, sign on someone's behalf, or buy credits)
- Host at a public HTTPS URL and set `"demo_recording_url": "<URL>"` under `extensions["com.openai"].review` in `plugins/signbento-openai/plugin.json`.

### 6. Build and verify the ZIP
```bash
node scripts/validate-all.mjs
node scripts/build-openai-zip.mjs
```
Output: `dist/signbento-openai-plugin.zip` (must include `mcp.json` on the **initial** upload — OpenAI does not allow adding an MCP server to an existing skills-only plugin later).

## Portal submission steps

1. **Upload ZIP:** Open `https://platform.openai.com/plugins` → **Upload new or existing plugin** → select verified **INSTADYN LLC** developer identity → upload `dist/signbento-openai-plugin.zip`.
   - Note: `plugins/signbento-openai/mcp.json` explicitly includes `authorizationUrl`, `tokenUrl`, and `client.mode: "cimd"` to avoid `mcp_auth_incomplete`.
2. **Resolve Metadata & Skills checks:** Inspect **Metadata & Skills**; fix any findings, rebuild ZIP, and re-upload if needed.
3. **Domain verification (`OPENAI_APPS_CHALLENGE`):**
   - Copy the exact verification token generated by the OpenAI portal.
   - On `yum72/signbento` (`services/api`), set the Cloudflare Worker secret on production:
     ```bash
     cd services/api
     npx wrangler secret put OPENAI_APPS_CHALLENGE --env production
     ```
   - Verify plain-text 200 response (exact token, no JSON):
     ```bash
     curl -i https://mcp.signbento.com/.well-known/openai-apps-challenge
     ```
   - Click **Verify domain** in the portal.
4. **Connect & scan MCP server (`https://mcp.signbento.com/mcp/openai`):**
   - Run **Scan Tools** in the **MCPs** tab.
   - Expected result: all served tools carry explicit `readOnlyHint`, `destructiveHint`, `openWorldHint`, with zero commerce/purchase tools or scopes.
   - If the portal requests per-tool annotation justifications, paste from `submission/openai-annotation-justifications.md` (regenerated from the final deployed commit).
5. **Enter review details (dashboard only — never inside ZIP):**
   - Enter the dedicated reviewer account credentials and login instructions (see `submission/reviewer-account-guide.md`).
   - Confirm all 5 positive + 3 negative test cases imported cleanly from `plugin.json` and pass on **both ChatGPT and Codex**.
   - Confirm `commerce: false` and `demo_recording_url`.
6. **Policy attestations & Submit:**
   - Complete attestations (after confirming restricted-data boundary & age wording posture) and submit for review.
   - Note on age wording: if review flags `signbento.com/privacy`'s "18 and over" line against OpenAI's 13–17 general-audience guideline, reply clarifying SignBento is a general business/document-signing productivity tool with no mature or age-restricted content (only standard legal contracting capacity in Terms/Privacy).
7. **Publish:** Once approved, click **Publish** manually in the portal.

## Immediate Codex Git Marketplace distribution (works as soon as repo is pushed)

```bash
codex plugin marketplace add <owner>/<repo>
codex plugin add signbento@signbento
```
