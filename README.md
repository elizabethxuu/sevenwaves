<p align="center">
  <img src="seven-waves/app/icon.svg" width="96" alt="Seven Waves spiral wave" />
</p>

<h1 align="center">Seven Waves</h1>

<p align="center">
  <b>Seven waves. Seven wishes.</b><br />
  A remote MCP server that turns seven New Year's wishes into a living vision board, and keeps them with you all year.<br />
  Made by <a href="https://github.com/elizabethxuu">Elizabeth Xu</a>.
</p>

<p align="center">
  <a href="https://github.com/elizabethxuu/sevenwaves/actions/workflows/ci.yml"><img src="https://github.com/elizabethxuu/sevenwaves/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="https://sevenwaves.app/api/health"><img src="https://img.shields.io/badge/MCP-Streamable%20HTTP-2f8f88" alt="MCP: Streamable HTTP" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-f5ae97" alt="MIT License" /></a>
  <a href="https://glama.ai/mcp/servers/elizabethxuu/sevenwaves"><img src="https://img.shields.io/badge/Glama-listed-2f8f88" alt="Listed on Glama" /></a>
  <a href="https://mcpservers.org/servers/elizabethxuu/sevenwaves"><img src="https://img.shields.io/badge/mcpservers.org-listed-f2856d" alt="Listed on mcpservers.org" /></a>
</p>

<p align="center">
  <a href="https://glama.ai/mcp/servers/elizabethxuu/sevenwaves"><img width="380" height="200" src="https://glama.ai/mcp/servers/elizabethxuu/sevenwaves/badge" alt="Seven Waves MCP server on Glama" /></a>
</p>

<p align="center">
  <a href="https://sevenwaves.app">Website</a> ·
  <a href="https://sevenwaves.app/docs">Docs</a> ·
  <a href="https://sevenwaves.app/legal/privacy">Privacy</a> ·
  <a href="LICENSE">MIT License</a>
</p>

<p align="center">
  <img src="docs/images/demo.gif" width="720" alt="Scrolling through the Seven Waves homepage" />
</p>

## What it does

On Copacabana at midnight on New Year's Eve, people dressed in white wade into the ocean and jump seven waves, making a wish with each one. Seven Waves brings that ritual to your AI: Claude, Cursor, VS Code or any other MCP client.

1. **Cast:** make seven wishes, one per wave, in your own words.
2. **Compose:** the model art-directs an editorial vision board (a headline, words, a palette and an image idea for every wave) at its own shareable link.
3. **Live it:** through the year, log reflections, get monthly check-ins on quiet waves, and watch lived wishes grow vivid on the board.

## Connect

**Server URL:** `https://sevenwaves.app/api/mcp`
Remote · Streamable HTTP · No sign-in required · Version 1.0.0 · Official MCP Registry: `app.sevenwaves/seven-waves` · [Glama](https://glama.ai/mcp/servers/elizabethxuu/sevenwaves) · [mcpservers.org](https://mcpservers.org/servers/elizabethxuu/sevenwaves) · The earlier address, `seven-waves.vercel.app`, still works · [Live status](https://sevenwaves.app/api/health)

[![Install in Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=seven-waves&config=eyJ1cmwiOiJodHRwczovL3NldmVud2F2ZXMuYXBwL2FwaS9tY3AifQ%3D%3D)
[![Install in VS Code](https://img.shields.io/badge/VS_Code-Install_Server-0098FF?logo=visualstudiocode&logoColor=white)](https://insiders.vscode.dev/redirect/mcp/install?name=seven-waves&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A//sevenwaves.app/api/mcp%22%7D)

| Client | Setup |
| --- | --- |
| Claude | Settings → Connectors → **Add custom connector**, then paste the URL |
| Claude Code | `claude mcp add --transport http seven-waves https://sevenwaves.app/api/mcp` |
| Cursor | `~/.cursor/mcp.json` → `{ "mcpServers": { "seven-waves": { "url": "https://sevenwaves.app/api/mcp" } } }` |
| VS Code | `.vscode/mcp.json` → `{ "servers": { "seven-waves": { "type": "http", "url": "https://sevenwaves.app/api/mcp" } } }` |
| stdio-only clients | `npx -y mcp-remote https://sevenwaves.app/api/mcp` |

Then say: *"Let's do Seven Waves for 2027. I'm in Rio."*

## Tools

| Tool | What it does | Read-only |
| --- | --- | --- |
| `start_ritual` | Begin a ritual for a year; returns a private `ritual_id` and a recovery phrase | No |
| `find_my_ritual` | Bring a ritual back in any chat from its recovery phrase | Yes |
| `recovery_phrase` | Create a recovery phrase for a ritual made before recovery phrases existed | No |
| `cast_wish` | Record the wish for wave 1 to 7, in the person's words | No |
| `compose_board` | Art-direct the board: headline, words, palette and image idea per wave | No |
| `share_board` | Return the public board link and preview image (never the private id) | Yes |
| `get_ritual` | Read a ritual back | Yes |
| `reflect` | Log a moment against a wish; that wave grows more vivid | No |
| `wave_check` | Monthly status across all seven waves (moving, quiet, lived) | Yes |
| `next_tide` | Find the quietest wave and commit one small action | No |
| `evolve_board` | Refresh the living board, optionally rewording a wave | No |
| `delete_ritual` | Permanently delete a ritual and its board (needs `confirm: "delete"`) | No, destructive |

Every tool ships MCP annotations (`readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`) and bounded inputs. The one destructive tool, `delete_ritual`, is marked `destructiveHint` and needs an explicit confirmation.

## Limits and reliability

- **Rate limit:** 120 requests a minute per client. Past that, the server answers with HTTP 429 and a `Retry-After` header.
- **Input limits:** wishes up to 280 characters, reflections up to 1,000, names up to 60.
- **Status:** [`/api/health`](https://sevenwaves.app/api/health) reports version, transport and storage health as JSON.
- **Storage:** Upstash Redis, served over HTTPS from Vercel.
- **The board in the chat:** in Claude and other apps that support MCP Apps, the board appears right in the conversation.
- **Real photos:** each wave gets an openly licensed photo with credit (via Openverse), or your own photo link.
- **Monthly wave checks:** every board comes with a calendar file, so a check-in reminder arrives on the 1st of each month.
- **Coming back:** every ritual gets a recovery phrase (four words and a number). In a new chat, say *"Find my Seven Waves, my phrase is …"*.
- **Private by design:** board links use a public share id, so a shared board can't be edited or deleted. Changes need the private `ritual_id`.
- **Structured results:** key tools return `structuredContent` with an `outputSchema`.
- **Monitoring:** anonymous totals in `/api/health`, Vercel Web Analytics without cookies, and an hourly uptime check.
- **Tests:** an end-to-end suite runs every tool, the prompt, the resources and the delete flow on each change (`npm test`).

**Prompt:** `seven_waves_ritual` runs the guided New Year's ritual end to end.
**Resources:** `board://{ritual_id}` (board and wave status as JSON) and `wishes://{ritual_id}` (the seven wishes as text).

<p align="center">
  <img src="docs/images/board.jpg" width="860" alt="A Seven Waves board" />
</p>

## Ask

Every board page has an **Ask this board** box. It answers questions like *"Which wave is quietest?"* from the board's own data, or with Claude when `ANTHROPIC_API_KEY` is set.

## Security and privacy

Report security issues privately through [GitHub security advisories](https://github.com/elizabethxuu/sevenwaves/security) rather than a public issue. See [SECURITY.md](SECURITY.md) and the [Security page](https://sevenwaves.app/legal/security).

Seven Waves stores the name and year you give, your wishes, the composed board and your reflections. There are no accounts and no tracking. Each board is public to anyone with its link and kept out of search engines, so keep private details out of your wishes. To delete everything, ask your AI to delete your Seven Waves. See the [Privacy Policy](https://sevenwaves.app/legal/privacy) and [Terms of Use](https://sevenwaves.app/legal/terms).

## Run it yourself

The app lives in [`seven-waves/`](seven-waves).

```bash
cd seven-waves
npm install
npm run dev   # MCP endpoint at http://localhost:3000/api/mcp
npm test      # end-to-end checks against BASE_URL (default http://localhost:3000)
```

Without Redis credentials, rituals are kept in memory. To deploy on Vercel, set the project's Root Directory to `seven-waves` and add **Upstash Redis** from the Vercel Marketplace.

| Variable | Required | Purpose |
| --- | --- | --- |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Yes, in production | Stores rituals and boards |
| `ANTHROPIC_API_KEY` | No | Lets Claude write answers in Ask |
| `CONTACT_EMAIL` | No | Shown on the Privacy, Accessibility and Security pages |
| `SITE_URL` | No | Overrides the public URL used in board links |

See [CONTRIBUTING.md](CONTRIBUTING.md) to help out and [CHANGELOG.md](CHANGELOG.md) for what changed.

**Stack:** Next.js 15 · [`mcp-handler`](https://www.npmjs.com/package/mcp-handler) · MCP TypeScript SDK v2 · Zod · Upstash Redis

## Disclaimer

Seven Waves is an independent project. It is not made, endorsed or sponsored by Anthropic. Claude is a trademark of Anthropic, used here only to describe what Seven Waves works with. Boards and answers are generated with AI for reflection and inspiration, and are not professional advice.

© 2026 Elizabeth Xu · [MIT License](LICENSE)
