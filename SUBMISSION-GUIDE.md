# SignBento Full-Visibility Submission Playbook (Claude + Codex/ChatGPT + MCP Registry)

This playbook covers all **four** distribution channels for SignBento so users discover and connect SignBento seamlessly across Claude (web, Desktop, Mobile, Cowork, Claude Code), ChatGPT, Codex, and MCP Registry clients.

## Architecture summary

| Channel | Endpoint | Artifact / Source | Portal / Command |
|---|---|---|---|
| **1. Claude MCP Connector** | `https://mcp.signbento.com/mcp` | Live remote MCP server | `claude.ai/directory/manage` → *MCP connector* |
| **2. Claude Plugin Bundle** *(paired with #1)* | `https://mcp.signbento.com/mcp` | `plugins/signbento/` in public GitHub repo | `claude.ai/directory/manage` → *Plugin bundle* |
| **3. OpenAI Universal Plugin (ChatGPT + Codex)** | `https://mcp.signbento.com/mcp/openai` | `dist/signbento-openai-plugin.zip` (built from `plugins/signbento-openai/`) | `platform.openai.com/plugins` |
| **4. Direct Git Marketplaces + Official MCP Registry** | `https://mcp.signbento.com/mcp` (or `/mcp/direct` for direct CLI/agent integrations with opt-in user checkout) | `.claude-plugin/marketplace.json`, `.agents/plugins/marketplace.json`, `registry/server.json` | `claude plugin marketplace add`, `codex plugin marketplace add`, `mcp-publisher publish` |

> **Analytics (PostHog Playbook):** SignBento's API emits server-side PostHog events under the pseudonymous `sba_...` account ID (`platform: "mcp"`, `mcp_surface`, `mcp_host`, `is_internal`): `mcp_oauth_connected`, `mcp_tool_called`, `mcp_plan_limit_hit`, and `checkout_started` (stitching directly into verified `purchase_completed` / `free_to_lifetime_converted` revenue).

## Recommended rollout order

### Phase A — Pre-publish local prep & site deploy
1. Review and approve the `signbento-site` branch updating `/terms` (full Product Terms of Service) and adding `/samples/sample-nda.pdf`, then merge & deploy to `https://signbento.com`.
2. Seed the dedicated synthetic reviewer account per [submission/reviewer-account-guide.md](submission/reviewer-account-guide.md).
3. Run local validation & ZIP build:
   ```bash
   node scripts/validate-all.mjs
   node scripts/build-openai-zip.mjs
   ```
4. Test locally in Claude Code & Codex before pushing publicly (see **Local Testing** below).

### Phase B — Publish the lightweight plugin repo to GitHub
1. Create a public GitHub repository (e.g. `yum72/signbento-plugin` or under an `instadyn` org — contains zero app source code and zero secrets).
2. Replace `<owner>/<repo>` placeholders in `README.md` (and `registry/server.json` if using `io.github.<owner>/signbento`), verify `node scripts/validate-all.mjs`, commit, and push `main`.
   - Note: `dist/` is gitignored so no `.zip` is ever committed into the repo.
3. Immediately available for direct CLI installs:
   - Claude Code: `claude plugin marketplace add <owner>/<repo>` → `claude plugin install signbento@signbento`
   - Codex: `codex plugin marketplace add <owner>/<repo>` → `codex plugin add signbento@signbento`

### Phase C — Submit to Claude (fastest path to live listing)
1. **MCP Connector first:** Follow [submission/claude-connector-kit.md](submission/claude-connector-kit.md) at `https://claude.ai/directory/manage` → **Submit new → MCP connector**.
2. **Paired Plugin Bundle second:** From the **same** `claude.ai` organization, follow [submission/claude-plugin-kit.md](submission/claude-plugin-kit.md) → **Submit new → Plugin bundle** (`Plugin path: plugins/signbento`) and pair it with the SignBento MCP Connector.

### Phase D — Submit to OpenAI (ChatGPT + Codex universal directory)
1. Start **INSTADYN LLC** business verification early at `https://platform.openai.com/settings/organization/general` (non-EU global residency project).
2. Record walkthrough video on ChatGPT & Codex, add `review.demo_recording_url` to `plugins/signbento-openai/plugin.json`, rebuild `dist/signbento-openai-plugin.zip`.
3. Follow [submission/openai-plugin-kit.md](submission/openai-plugin-kit.md) to upload ZIP, set `OPENAI_APPS_CHALLENGE` secret on `signbento-api-production`, run tool scan (48 tools), attach justifications from [submission/openai-annotation-justifications.md](submission/openai-annotation-justifications.md), enter reviewer credentials in the portal, and submit.

### Phase E — Publish to Official MCP Registry
1. Follow [registry/README.md](registry/README.md) to publish `registry/server.json` via `mcp-publisher`.

## Local testing commands (before going public)

```bash
# 1. Validate every manifest, skill, marketplace, and registry schema
node scripts/validate-all.mjs

# 2. Build & validate the OpenAI/Codex plugin ZIP
node scripts/build-openai-zip.mjs

# 3. Test Codex local marketplace registration (point at local folder)
codex plugin marketplace add /home/hamza/Documents/Projects/signbento-plugin
codex plugin marketplace list

# 4. Test Claude Code plugin validation (when claude native binary is installed)
claude plugin validate ./plugins/signbento
claude plugin validate .
```
