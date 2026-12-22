---
name: use-templates
description: Browse and fill SignBento starter agreements or saved templates to prepare a new signing request. Use when the user wants to start from a template (such as an NDA, service agreement, or saved SignBento template) instead of uploading their own PDF.
---

# Start an Agreement from a SignBento Template

Use SignBento's template tools to select a starter agreement or saved template, gather every required value from the user, and prepare an agreement for their review and approval.

## Core safety rules

- **Connecting & auth:** If a SignBento plugin server shows as needing authentication, search your available/deferred tools for an already-connected SignBento connector before asking the user to sign in. When sign-in is genuinely needed, ask the user to connect or sign in to SignBento through their assistant's MCP settings.
- **Never invent values:** Every name, date, amount, address, email, or clause choice must come explicitly from the user.
- **Not legal advice — user-selected wording only:** Show the template's notice word for word. Explain factually what a starter template's text says and what each clause option changes, without advising which legal option to choose or drafting legal advice. Where a legal document is being prepared for others to sign, remind the user to review the complete document carefully (and consult a qualified professional if needed) and note transparently when AI assisted in preparation.
- **Restricted data boundary:** never enter government identifiers (such as SSNs or passport numbers), payment-card numbers (PCI), protected health information (PHI), or credentials/secrets into template fields or free text.
- **Human approval required:** Always show SignBento's `review_url` as a clickable link so the user reads the entire generated document and approves it in SignBento before anything is sent. Never display internal upload or approval tokens.
- **Never** offer purchases, pricing, or checkout/upgrade links, and never web-search for or link to checkout, app store, or upgrade pages; account upgrades happen only inside SignBento.

## Required permissions

Using templates end to end requires `templates.read`, `workspace.write`, `agreements.write`, and (if using emailed `MANAGED` delivery) `delivery.write`. If `SCOPE_REQUIRED` is returned, inform the user which permission is missing and offer `MANUAL` delivery (for missing `delivery.write`) or reconnecting with the needed scope enabled.

## Steps

1. Call `signbento_list_templates` to list SignBento's starter agreements and (when the Templates box is enabled on the connection) the user's saved templates.
2. Confirm with the user which template fits what they want.
3. Call `signbento_get_template` with `template_id`:
   - Show the template's `notice` word for word.
   - For starter templates, read `wording` (`{{field_id}}` = field value, `[[choice_id]]` = selectable clause) to explain what needs to be filled.
   - Ask the user for every active field with `filled_by: "preparer"` (using the exact date format specified by the template) and every required choice. Leave signer-filled fields blank for the signers.
   - For saved templates, note that wording is not returned and signers fill the fields; confirm recipients and delivery mode.
4. Call `signbento_get_account` to pick `MANAGED` vs `MANUAL` delivery (following `prepare-signature` delivery rules), and ask for recipient emails if using `MANAGED` delivery.
5. Call `signbento_instantiate_template` with:
   - `client_request_id`, `template_id`, collected preparer values and choices
   - `participants`, `delivery_mode`, `routing_mode` (`PARALLEL` or `SEQUENTIAL`), `sender_order` (`BEFORE` or `AFTER`, always required), `sender_role_id` and `sender_name` (only when the sender signs), and `save_completed_copy: false`
6. Show the returned `review_url` as a clickable link so the user can inspect the full generated document and approve it in SignBento.
7. Poll `signbento_get_review_status` with `review_id` until a terminal state (`APPROVED`, `REJECTED`, `EXPIRED`, `INVALIDATED`, `COMMITTED` — stop immediately on non-approved terminal states; never poll unboundedly).
8. Once approved with `review_token`, call `signbento_commit_envelope` (`client_request_id`, `review_id`, `review_token`) and show the returned browser continuation link so the user completes sending/activation in SignBento. For `MANUAL` delivery, after browser activation completes, call `signbento_commit_manual_share` (`client_request_id`, `review_id`) to reveal signing links.
