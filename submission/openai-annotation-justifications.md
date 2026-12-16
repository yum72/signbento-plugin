# Annotation justifications for the OpenAI portal

Generated from the side-effect registry for the tools the OpenAI adapter serves. Regenerate from the deployed commit before filing:
`pnpm --filter @signbento/mcp exec tsx src/openai-justifications-cli.ts`

### `signbento_how_to`

- Why: Returns the call order and inputs for the main workflows; changes nothing.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_product_overview`

- Why: Describes the product and its two plans; changes nothing.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_plan_comparison`

- Why: Describes the two plans and their published limits; changes nothing.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_supported_workflows`

- Why: Lists the agreement workflows this service supports today; changes nothing.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_start_onboarding`

- Why: Mints a short-lived continuation handle for one onboarding intent; creates no account.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_privacy_summary`

- Why: Describes what stays on the device and what the service keeps; changes nothing.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_get_account`

- Why: Reads the account’s own profile and plan; changes nothing.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_list_envelopes`

- Why: Reads the agreements this host grant may see; changes nothing.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_get_envelope`

- Why: Reads one agreement’s state, participants and deadlines; changes nothing.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_list_received`

- Why: Reads the agreements this account received, one page at a time; changes nothing.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_get_received`

- Why: Reads one agreement the account received and what it may do with it; returns no signing link and changes nothing.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_get_attention`

- Why: Reads what the remote service reports as needing attention; changes nothing.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_get_final_artifacts`

- Why: Reads completed artifact references under their retention class; changes nothing.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_get_connection_activity`

- Why: Reads the account’s host and grant activity; changes nothing.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_describe_capabilities`

- Why: Reads which actions this account and host may take; declares nothing and changes nothing.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_begin_document_handoff`

- Why: Opens a handoff with an upload slot; the host PUTs the PDF to SignBento, and the person confirms it on their device.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: true`: Its effect reaches past this account’s own records, as the line above says.

### `signbento_get_handoff_status`

- Why: Reads one handoff’s state as it is; changes nothing.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_cancel_handoff`

- Why: Cancels an open handoff terminally: the pending device upload can never be resumed or reopened.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: true`: What it ends or replaces can’t be undone, as the line above says.
- `openWorldHint: true`: Its effect reaches past this account’s own records, as the line above says.

### `signbento_prepare_envelope`

- Why: Opens a review with fields placed and returns its link; no agreement is activated yet.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_get_review_status`

- Why: Polls a prepared review and returns a recorded approval token; performs no action itself.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_commit_envelope`

- Why: Consumes the approval and returns a browser completion; sending needs the person’s own clicks on the review page and in the editor.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_get_editor_link`

- Why: Mints a short-lived browser continuation for the draft; it carries no send or sign authority.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_commit_manual_share`

- Why: Records the manual share the person made in the browser; only the account’s own record changes.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_get_signing_link`

- Why: Reveals a signer’s own link and records the reveal; nothing is sent and no delivery is claimed.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_prepare_correction`

- Why: Validates a recipient correction and returns a review; nothing changes until it is committed.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_commit_correction`

- Why: Applies the approved correction and rotates the recipient’s capability, so the previous link stops working.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: true`: What it ends or replaces can’t be undone, as the line above says.
- `openWorldHint: true`: Its effect reaches past this account’s own records, as the line above says.

### `signbento_prepare_resend`

- Why: Prepares one resend or reminder and returns a review; nothing is queued until commit.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_commit_resend`

- Why: Applies the approved resend within the registered resend caps: queues a managed email resend (delivery outcome unknown) or reveals a manual signing link.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: true`: Its effect reaches past this account’s own records, as the line above says.

### `signbento_prepare_void`

- Why: Prepares a terminal void and returns a review; the agreement stays usable until commit.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_commit_void`

- Why: Voids the approved agreement and revokes every outstanding capability; recipients’ links stop working for good.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: true`: What it ends or replaces can’t be undone, as the line above says.
- `openWorldHint: true`: Its effect reaches past this account’s own records, as the line above says.

### `signbento_prepare_decline`

- Why: Prepares a terminal decline and returns a review; the agreement stays as it is until commit.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_commit_decline`

- Why: Declines the approved received agreement and revokes this participant’s capability; the agreement ends for good.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: true`: What it ends or replaces can’t be undone, as the line above says.
- `openWorldHint: true`: Its effect reaches past this account’s own records, as the line above says.

### `signbento_prepare_expiry_extension`

- Why: Prepares a longer deadline and returns a review; the agreement keeps its deadline until commit.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_commit_expiry_extension`

- Why: Applies the approved deadline; the earlier deadline and any expiry already queued no longer apply.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: true`: What it ends or replaces can’t be undone, as the line above says.
- `openWorldHint: true`: Its effect reaches past this account’s own records, as the line above says.

### `signbento_get_analytics`

- Why: Reads the connected agreement metrics for the host-authorized set; changes nothing.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_get_field_data`

- Why: Reads accepted field references with their provenance; changes nothing.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_get_audit_events`

- Why: Reads a bounded window of one agreement’s audit chain; changes nothing.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_get_job`

- Why: Reads one job’s state, outcome and poll bound; changes nothing.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_search_workspace`

- Why: Reads the grant’s own published copies, filtered before matching; snippets need content.read.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_list_workspace_items`

- Why: Lists the published copies the grant may see, as metadata, from the same predicate search uses.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_get_workspace_item`

- Why: Reads one published copy the grant may see, as metadata; an item outside the grant answers not found.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_prepare_workspace_change`

- Why: Writes nothing and reads nothing: it returns the fixed Settings address where the person publishes.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_list_templates`

- Why: Lists the templates the person can start from and their roles; changes nothing.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_get_template`

- Why: Describes one template: its notice, roles, fields and choices; changes nothing.
- `readOnlyHint: true`: It only reads and changes nothing.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_instantiate_template`

- Why: Makes the agreement from a template, stages it and opens a review; nothing is activated yet.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_prepare_account_action`

- Why: Freezes one account action and returns a secure continuation the person approves in the browser.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_prepare_batch`

- Why: Freezes a named batch and its digest for review; no agreement changes until every item is committed.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: false`: It ends or overwrites nothing the person already has.
- `openWorldHint: false`: Its effect stays inside SignBento’s own records for this account.

### `signbento_commit_batch`

- Why: Performs the batch a person approved, once per item; a moved revision is refused and a sent item cannot be recalled.
- `readOnlyHint: false`: It writes to SignBento, as the line above says.
- `destructiveHint: true`: What it ends or replaces can’t be undone, as the line above says.
- `openWorldHint: true`: Its effect reaches past this account’s own records, as the line above says.
