# Reviewer Account Setup & Synthetic Data Seeding Guide

Both Anthropic and OpenAI require a dedicated, pre-populated **synthetic** reviewer account that stays active and healthy across initial review and subsequent re-reviews.

> **Never put reviewer credentials inside any Git repo or plugin ZIP.**

## 1. Synthetic data to seed on the reviewer account

Seed these exact synthetic items on a dedicated reviewer account (using RFC 2606 `@example.com` counterparties so no real inbox is ever emailed):

1. **Active sent agreement (waiting on signer):**
   - **Title:** `Sample Service Agreement`
   - **Delivery mode:** Manual share (counterparty role `Counterparty`, synthetic email `ada@example.com`)
   - **State:** Sent / waiting on the counterparty role to sign
   - **Why:** Directly satisfies OpenAI positive test cases #4 (*"Which of my agreements are waiting on someone?"*) and #5 (reporting signing status, outstanding role, and `agreement_url`), plus Claude example prompt #3.
   - *Note:* `signbento_get_envelope` intentionally withholds recipient names and email addresses, returning roles, signing order, states, and observed timestamps (plus `participant_id` only for agreements created via that connection's grant).
2. **Completed agreement:**
   - **Title:** `Completed Sample Consulting Agreement`
   - **State:** Completed with finalized PDF and audit certificate available
   - **Why:** Lets reviewers exercise `signbento_get_final_artifacts`, `signbento_get_audit_events`, and `signbento_get_field_data` (`values_withheld` evidence references).
3. **Saved template (1 synthetic template):**
   - **Title:** `Sample Freelance SOW Template`
   - **Why:** Lets reviewers test `signbento_list_templates` + `signbento_get_template` with the Templates permission enabled alongside SignBento's built-in starter agreements.
4. **Published workspace item (1 synthetic PDF):**
   - **Title:** `Sample Mutual NDA` (upload `https://signbento.com/samples/sample-nda.pdf` to workspace)
   - **Why:** Lets reviewers test `signbento_search_workspace`, `signbento_list_workspace_items`, and `signbento_get_workspace_item`.
5. **Sample attachment for live "prepare" test:**
   - Public URL: `https://signbento.com/samples/sample-nda.pdf` (referenced in `plugins/signbento-openai/plugin.json` positive test case #3 `file_attachment_urls`).

### Entitlements & fixture renewal schedule
- Grant the reviewer account **Lifetime** entitlement (so reviewers can test `correction`, `expiry_extension`, workspace limits, and managed delivery flows without hitting Free-tier caps) and ensure the test connection approves the scopes needed for the tools being tested (`profile.read`, `agreements.read`, `agreements.write`, `workspace.read`, `workspace.write`, `templates.read`, `templates.write`, `content.read`, `delivery.write`, `evidence.read`).
- **Renewal cadence (important):** Active requests expire at their signing deadline (default 30 days on Lifetime / 7 days on Free), and temporary server copies of completed artifacts are deleted 30 days after completion on Lifetime (7 days on Free) plus a 24-hour purge window. Re-seed `Sample Service Agreement` and `Completed Sample Consulting Agreement` every ~21 days while review or re-review windows are active so test fixtures never expire mid-review.

## 2. Platform-specific reviewer sign-in rules

SignBento's production sign-in methods are **Email 6-digit code / one-tap link**, **Passkeys**, **Google**, and **Apple** (`emailAndPassword` is disabled by design). SignBento also supports **`DEV-025` store-review fixed code** (`REVIEW_SIGNIN_EMAIL` + `REVIEW_SIGNIN_CODE` secrets on `signbento-api-production`), which accepts a static 6-digit code for one address with no email sent (while retaining Turnstile and rate-limit checks).

### Anthropic (Claude Connectors Directory)
- **Do NOT put reviewer credentials into the portal form.** Anthropic's current submission documentation explicitly tells developers to keep credentials out of the portal; if Anthropic escalates the listing to human **Verified** review, reviewers will request test-account access by email.
- Keep the seeded reviewer account ready so you can supply working instructions promptly if `mcp-review@anthropic.com` contacts you.

### OpenAI (ChatGPT & Codex Plugins Directory)
- **Strict policy constraint:** OpenAI's submission docs explicitly state reviewer credentials *"should work immediately without MFA approval, email or SMS codes, magic links, or private-network access"* and expect an immediately usable login/password flow.
- **Unverified risk with `DEV-025`:** Although `DEV-025` avoids checking an email inbox, the reviewer still encounters a 6-digit code-entry screen and Cloudflare Turnstile. Whether OpenAI's human reviewers accept `DEV-025` is **unverified** until tested or confirmed with OpenAI support.
  - **Option 1 (zero backend change first):** Enter the `DEV-025` address + static 6-digit code in the OpenAI portal dashboard with an explicit note that the code is fixed server-side with zero inbox lookup required, and verify if OpenAI accepts it.
  - **Option 2 (if OpenAI rejects the code-entry / Turnstile screen):** Implement a tightly scoped, review-only credential path gated by production secrets specifically for the single synthetic reviewer account.

## 3. Credential continuity & rotation
- **Never disable or rotate reviewer credentials silently while a listing is in review or subject to re-review.** Whenever you rotate the reviewer credential on `signbento-api-production`, immediately update the matching credential in the OpenAI portal (and notify Anthropic if an active Verified review is underway).
- Keep the synthetic sample items intact on the reviewer account after publication.
