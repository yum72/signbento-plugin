# SignBento

Prepare documents for signature, track agreements waiting on signers, and start from templates directly from Claude.

SignBento connects Claude to your SignBento account through the remote SignBento MCP server. Claude prepares agreements, places signature and date fields, checks who still needs to sign, and summarizes agreement status. Every send, void, resend, correction, deadline extension, or decline requires your explicit review and approval on SignBento before anything goes out, and Claude can never sign on anyone's behalf.

## Use it

1. Install from the SignBento marketplace (`/plugin install signbento@signbento`) or Claude Plugins Directory, then connect your SignBento account when prompted (OAuth sign-in, no API key required).
2. Ask Claude to prepare a PDF or image for signature, sign a document yourself, check which agreements are waiting on someone, or fill in a starter or saved template.
3. Open the SignBento review link Claude returns to inspect the document, verify fields and recipients, and approve or send it yourself.

## Included skills

- **prepare-signature** — Upload a PDF, PNG, or JPEG, place signature and date fields (including anchor tags on generated PDFs), choose self-sign vs sending to others, and hand over to SignBento for your approval.
- **track-agreements** — Check agreements waiting on action, see who has viewed or signed, get signing links or completion artifacts, inspect received agreements, and prepare approved changes (resend, extend deadline, correct, void, or decline).
- **use-templates** — List SignBento starter agreements or your saved templates, collect required preparer fields and clause choices, and instantiate an agreement for your review.

## Data and privacy

This plugin connects to SignBento's remote MCP server at `https://mcp.signbento.com/mcp` and uploads files you choose to send to `https://api.signbento.com`. It stores nothing locally itself. Only the permissions you approve on the SignBento OAuth consent screen are granted to Claude, and you can revoke access at any time in SignBento settings.

- Documentation: https://signbento.com/connect/mcp
- Privacy policy: https://signbento.com/privacy
- Terms of service: https://signbento.com/terms
- Support: https://signbento.com/support (`support@instadyn.com`)
