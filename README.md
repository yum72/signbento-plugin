# SignBento Plugin & MCP Distribution

Official plugin bundle, workflow skills, marketplace catalogs, and MCP configuration for **SignBento** (`https://signbento.com`).

SignBento lets your AI assistant prepare documents for signature, place fields, instantiate templates, and check who still needs to sign. Every send, resend, correction, deadline extension, void, or decline requires your explicit review and approval on SignBento — the assistant never sends or signs on anyone's behalf.

## Install

### Claude (claude.ai, Desktop, Mobile, Cowork, Claude Code)
- **Claude Directory / Marketplace:** Search **SignBento** under **Customize → Connectors** or **Plugins** once listed.
- **Claude Code marketplace (direct from GitHub):**
  ```bash
  claude plugin marketplace add yum72/signbento-plugin
  claude plugin install signbento@signbento
  # Or inside an interactive Claude Code session: /plugin install signbento@signbento
  ```
- **Claude Code MCP only:**
  ```bash
  claude mcp add --transport http signbento https://mcp.signbento.com/mcp
  ```

### ChatGPT & Codex
- **ChatGPT / Codex Plugin Directory:** Search **SignBento** in the Plugins Directory once listed.
- **Codex marketplace (direct from GitHub):**
  ```bash
  codex plugin marketplace add yum72/signbento-plugin
  codex plugin add signbento@signbento
  codex mcp login signbento
  ```
- **Codex CLI MCP only:**
  ```bash
  codex mcp add signbento --url https://mcp.signbento.com/mcp
  codex mcp login signbento
  ```

## Repository layout

- `plugins/signbento/` — Claude Plugin Bundle (`.claude-plugin/plugin.json`, `.mcp.json`, workflow `skills/`, `README.md`, `LICENSE`).
- `plugins/signbento-openai/` — Portable Agent Plugin for OpenAI Portal ZIP upload (`plugin.json`, `mcp.json`, workflow `skills/`, `assets/`).
- `plugins/signbento-codex/` — Codex CLI Git Marketplace bundle (`plugin.json`, `mcp.json` without `extensions`, workflow `skills/`, `assets/`).
- `.claude-plugin/marketplace.json` — Claude Code marketplace catalog.
- `.agents/plugins/marketplace.json` — Codex / ChatGPT Git marketplace catalog.
- `registry/server.json` — Official MCP Registry (`registry.modelcontextprotocol.io`) descriptor.
- `scripts/` — Validation (`validate-all.mjs`) and OpenAI ZIP builder (`build-openai-zip.mjs`).
- `submission/` & `SUBMISSION-GUIDE.md` — Portal submission kits and checklists.

## Support & legal

- Connect guide: https://signbento.com/connect/mcp
- Privacy policy: https://signbento.com/privacy
- Terms of service: https://signbento.com/terms
- Support: https://signbento.com/support (`support@instadyn.com`)
