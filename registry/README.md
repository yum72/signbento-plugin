# Official MCP Registry (`registry.modelcontextprotocol.io`)

`server.json` registers SignBento's remote Streamable HTTP MCP server (`https://mcp.signbento.com/mcp`) in the Official MCP Registry (`2025-12-11` schema).

## Prerequisites

Install `mcp-publisher`:

```bash
brew install mcp-publisher
```

(Or install the latest binary from `https://github.com/modelcontextprotocol/registry`.)

## Namespace verification (choose one)

### Option A — Custom domain namespace `com.signbento/signbento` (Recommended)

`server.json` is preconfigured for `com.signbento/signbento`. Generate an Ed25519 key pair (keep the private key secret and outside any repository), publish the public key using either DNS TXT or HTTP `.well-known`, then authenticate and publish per the official `mcp-publisher` CLI reference (`https://github.com/modelcontextprotocol/registry/blob/main/docs/reference/cli/commands.md`):

- **DNS TXT (`signbento.com`):** publish `v=MCPv1; k=ed25519; p=<base64-pubkey>` and run:
  ```bash
  export MCP_PRIVATE_KEY="<hex-private-key>"
  mcp-publisher login dns --domain signbento.com
  ```
  (or pass `--private-key-file <path-to-key>`).
- **HTTP (`https://signbento.com/.well-known/mcp-registry-auth`):** serve `v=MCPv1; k=ed25519; p=<base64-pubkey>` as plain text and run:
  ```bash
  export MCP_PRIVATE_KEY="<hex-private-key>"
  mcp-publisher login http --domain signbento.com
  ```
- Then publish:
  ```bash
  cd registry
  mcp-publisher publish
  ```

### Option B — GitHub namespace `io.github.<owner>/signbento`

For instant GitHub OAuth namespace verification with no DNS or `.well-known` changes:

1. Change `"name"` in `registry/server.json` to `"io.github.<owner>/signbento"` (matching the GitHub account or organization hosting this public repo) and add `"repository": { "url": "https://github.com/<owner>/<repo>", "source": "github" }`.
2. Run:
   ```bash
   cd registry
   mcp-publisher login github
   mcp-publisher publish
   ```

## Verify listing

```bash
curl -sS "https://registry.modelcontextprotocol.io/v0/servers?search=signbento" | jq
```
