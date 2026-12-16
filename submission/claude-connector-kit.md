# Claude MCP Connector Submission Kit

Portal: `https://claude.ai/directory/manage` → **Submit new** → **MCP connector**

> Submit this **first** from the paid `claude.ai` account/organization that will permanently own SignBento's Claude listings (Pro, Max, Ultra, Team Owner, or Enterprise with Directory permission). Then submit the paired Plugin Bundle (`claude-plugin-kit.md`) from the **same** organization so Anthropic pairs the two listings and deduplicates tools.

## Step 1 — Connection
- **Server URL:** `https://mcp.signbento.com/mcp`
- **Transport:** Streamable HTTP (OAuth 2.1 + PKCE S256, CIMD + DCR supported)

## Step 2 — Tools
- Portal automatically syncs tools from `https://mcp.signbento.com/mcp`.
- Live verification (2026-12-16): all served tools carry `title`, `readOnlyHint`, `destructiveHint`, and `openWorldHint`.

## Step 3 — Listing
- **Display name (≤ 100 chars):** `SignBento`
- **Permanent URL slug:** `signbento` *(permanent once published → `https://claude.ai/directory/connectors/signbento`)*
- **One-liner (≤ 200 chars):**
  `Prepare PDFs and templates for signature, track who still needs to sign, and manage agreements — with mandatory human approval on SignBento before anything is sent.`
- **Full description (≤ 2,000 chars):**
  ```text
  SignBento is a local-first document-signing app for freelancers, contractors, and small businesses. Connect SignBento to Claude to prepare PDFs, images, or starter and saved templates for signature, place signature and date fields, check which agreements are waiting on signers, and review completion status.

  Human-in-the-loop by design: consequential agreement actions (sending, resending, extending deadlines, correcting recipients, voiding, or declining) always return a SignBento review link where you inspect the document, verify signers and fields, and approve it yourself before anything goes out. Claude can never sign on anyone's behalf, and nothing is sent without your explicit approval in SignBento.

  What you can do with SignBento in Claude:
  - Upload a PDF, PNG, or JPEG and prepare an agreement with signers and fields (or open a self-sign link when you are the only signer).
  - Start from SignBento starter agreements or your saved templates (when enabled on your connection).
  - Check which agreements need attention, see observed signer status and roles, and open agreement links or completed document links in SignBento.
  - Inspect received agreements and prepare approved updates (void, resend, extend deadline, correct, or decline).

  Requires a SignBento account (https://app.signbento.com/sign-in) for account-scoped tools. You choose which permissions to grant on the SignBento OAuth consent screen and can disconnect at any time.
  ```
- **Categories (pick 1–5 matching portal list):** `Productivity`, `Business` (or `Business Operations` depending on portal options)
- **Documentation URL:** `https://signbento.com/connect/mcp`
- **Privacy policy URL:** `https://signbento.com/privacy`
- **Support contact / URL:** `https://signbento.com/support` / `support@instadyn.com`
- **Icon:** `plugins/signbento/assets/logo.png` (512×512 PNG)

## Step 4 — Use cases & Example prompts (at least 3 required)
- **Access type:** Reads and writes (all consequential agreement actions — send, void, resend, extend, correct, decline — require human review and approval in SignBento; lightweight operational writes such as opening or cancelling an upload handoff slot do not send or modify agreements)
- **What users need first:** A SignBento account (free or paid) at `https://app.signbento.com/sign-in`. For uploading attached PDFs directly from sandboxed chat, users can optionally add `api.signbento.com` under Claude **Settings → Capabilities → Allowed websites** (or use the SignBento handoff link directly).
- **Working example prompts (≥ 3):**
  1. `What can SignBento do, and how does sending a PDF for signature work?`
  2. `Prepare the attached NDA for Ada Example (ada@example.com) to sign. I'll share the signing link myself.`
  3. `Which of my SignBento agreements are waiting on someone, and what is the signing status of the Sample Service Agreement?`
  4. `List available SignBento starter templates and help me prepare one for my review.`

## Step 5 — Company
- **Company name:** `Instadyn LLC`
- **Website:** `https://signbento.com`
- **Primary contact:** `support@instadyn.com` (or founder email)

## Step 6 — Authentication
- **Type:** OAuth 2.0 (CIMD + DCR, PKCE S256)
- **Authorization server metadata:** `https://api.signbento.com/.well-known/oauth-authorization-server`
- **Protected resource metadata:** `https://mcp.signbento.com/.well-known/oauth-protected-resource`
- **Allowed redirect URIs:** `https://claude.ai/api/mcp/auth_callback` + loopback `http://localhost/callback` and `http://127.0.0.1/callback` (already permitted by `services/api/src/mcp/oauth/clients.ts`)

## Step 7 — Data handling
- **First-party API:** Yes — Instadyn LLC owns and operates `mcp.signbento.com` and `api.signbento.com`.
- **Health data (PHI):** No.
- **Sponsored content / ads:** No.
- **Conversation harvesting:** No — SignBento tools never query Claude memory, conversation history, or unrelated uploaded files.

## Step 8 — Test & launch
- **Pre-submission check:** Confirm you tested SignBento as a custom connector in Claude (`https://mcp.signbento.com/mcp`) and verified the tools cleanly.
- **Reviewer access (important):** Anthropic's current submission documentation explicitly instructs developers **not to enter test-account credentials inside the portal form**. Keep a dedicated, seeded synthetic test account ready (`submission/reviewer-account-guide.md`); if Anthropic escalates the listing for human **Verified** review, reviewers will request test access by email.

## Step 9 — Compliance acknowledgments
Review and confirm all seven portal acknowledgments:
1. Software Directory Policy & Directory Terms (including security vulnerability contact — `https://signbento.com/.well-known/security.txt` is live)
2. First-party API ownership (`Instadyn LLC`)
3. Financial transactions: SignBento does not transfer money or execute autonomous financial transactions; purchase initiation stays withheld/user-confirmed on SignBento
4. No AI image/video/audio generation
5. No prompt injection in tool descriptions or responses (and server instructions explicitly treat user/counterparty strings as untrusted data)
6. No conversation data collection
7. Public documentation live at `https://signbento.com/connect/mcp`

> **Policy note (Anthropic Usage Policy — High-risk Legal):** Anthropic's Usage Policy classifies *"preparing legal documents for them to sign or file"* as a High-risk Legal area requiring qualified-person review and direct AI-use disclosure where applicable (with exclusions for carrying out a decision a person already made and internal drafting). Ordinary sender review alone may not satisfy qualified-person review for covered legal uses — have legal counsel confirm scope before filing, keep workflows strictly limited to user-selected wording, factual explanations, and explicit user choices, and establish any required AI-use disclosure for covered legal use cases.

## Step 10 — Review, Publish & Optional Org Verification
- Submit → automated policy scan runs → **Community** listing activates once approved (click **Publish** if prompted).
- After publishing, you can optionally request **Verified organization** status via **Submissions → Help and appeals** in `claude.ai/directory/manage`.
