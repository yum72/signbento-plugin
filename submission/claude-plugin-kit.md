# Claude Plugin Bundle Submission Kit

Portal: `https://claude.ai/directory/manage` → **Submit new** → **Plugin bundle**

> Submit this from the **same** paid `claude.ai` organization that owns the SignBento MCP Connector (`claude-connector-kit.md`). Pointing the bundle's `.mcp.json` at `https://mcp.signbento.com/mcp` allows Anthropic to pair both listings so users get SignBento's workflow skills + one deduplicated set of MCP tools across claude.ai, Cowork, and Claude Code.

## Prerequisites
1. Push `/home/hamza/Documents/Projects/signbento-plugin` to your chosen GitHub repository (`<owner>/<repo>`, e.g. `yum72/signbento-plugin` or an `instadyn` org repo).
   - Repo may be **private** during validation and submission, and must be **public** before the listing goes live.
2. Connect that GitHub account in `claude.ai` settings (must have push permission on the repository).
3. Run local validation before pushing:
   ```bash
   node scripts/validate-all.mjs
   claude plugin validate ./plugins/signbento
   ```

## Portal form values

### Source step
- **Repository:** `https://github.com/<owner>/<repo>` (or `<owner>/<repo>`)
- **Plugin path:** `plugins/signbento`
- **Branch or tag:** `main`
- Click **Validate** and verify zero **Blocking** findings.

### Listing & pairing
- **Plugin ID / name:** `signbento` (read from `plugins/signbento/.claude-plugin/plugin.json`)
- **Display name:** `SignBento`
- **Version:** `1.0.0`
- **Paired MCP Connector:** Select your `SignBento` MCP Connector (`https://mcp.signbento.com/mcp`) submitted from the same organization.
- **Description / README:** Automatically pulled from `plugins/signbento/README.md` (312 non-code words; covers what it does, how to use it, and what data it sends).
- **License:** MIT (`plugins/signbento/LICENSE` and `plugin.json`).

## Immediate Claude Code distribution (works as soon as repo is pushed)

Users on Claude Code can install the plugin immediately via the repo's `.claude-plugin/marketplace.json` without waiting for directory review:

```bash
claude plugin marketplace add <owner>/<repo>
claude plugin install signbento@signbento
```

## Updating later
- Bump `"version"` in `plugins/signbento/.claude-plugin/plugin.json` (and keep `plugins/signbento-openai/plugin.json` in sync if skills changed).
- Push to `main`; the directory picks up new versions from the tracked branch and runs automated validation + security scan.
