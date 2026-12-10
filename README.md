<p align="center">
  <img src="seven-waves/app/icon.svg" width="96" alt="Seven Waves spiral wave" />
</p>

<h1 align="center">Seven Waves</h1>

<p align="center">
  <b>Seven waves. Seven wishes.</b><br />
  A remote MCP server that turns seven New Year's wishes into a living vision board, and keeps them with you all year.
</p>

<p align="center">
  <a href="https://seven-waves.vercel.app">Website</a> ·
  <a href="https://seven-waves.vercel.app/docs">Docs</a> ·
  <a href="https://seven-waves.vercel.app/legal/privacy">Privacy</a> ·
  <a href="LICENSE">MIT License</a>
</p>

<p align="center">
  <img src="docs/images/home.jpg" width="860" alt="Seven Waves homepage" />
</p>

## What it does

On Copacabana at midnight on New Year's Eve, people dressed in white wade into the ocean and jump seven waves, making a wish with each one. Seven Waves brings that ritual to Claude and any other MCP client.

1. **Cast:** make seven wishes, one per wave, in your own words.
2. **Compose:** the model art-directs an editorial vision board (a headline, words, a palette and an image idea for every wave) at its own shareable link.
3. **Live it:** through the year, log reflections, get monthly check-ins on quiet waves, and watch lived wishes grow vivid on the board.

## Connect

**Server URL:** `https://seven-waves.vercel.app/api/mcp`
Remote · Streamable HTTP · No sign-in required · Version 1.2 · [Live status](https://seven-waves.vercel.app/api/health)

| Client | Setup |
| --- | --- |
| Claude | Settings → Connectors → **Add custom connector**, then paste the URL |
| Claude Code | `claude mcp add --transport http seven-waves https://seven-waves.vercel.app/api/mcp` |
| Cursor | `~/.cursor/mcp.json` → `{ "mcpServers": { "seven-waves": { "url": "https://seven-waves.vercel.app/api/mcp" } } }` |
| VS Code | `.vscode/mcp.json` → `{ "servers": { "seven-waves": { "type": "http", "url": "https://seven-waves.vercel.app/api/mcp" } } }` |
| stdio-only clients | `npx -y mcp-remote https://seven-waves.vercel.app/api/mcp` |

Then say: *"Let's do Seven Waves for 2027. I'm in Rio."*

## Tools

| Tool | What it does | Read-only |
| --- | --- | --- |
| `start_ritual` | Begin a ritual for a year; returns a `ritual_id` | No |
| `cast_wish` | Record the wish for wave 1 to 7, in the person's words | No |
| `compose_board` | Art-direct the board: headline, words, palette and image idea per wave | No |
| `share_board` | Return the public board link and preview image | Yes |
| `get_ritual` | Read a ritual back | Yes |
| `reflect` | Log a moment against a wish; that wave grows more vivid | No |
| `wave_check` | Monthly status across all seven waves (moving, quiet, lived) | Yes |
| `next_tide` | Find the quietest wave and commit one small action | No |
| `evolve_board` | Refresh the living board, optionally rewording a wave | No |

Every tool ships MCP annotations (`readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`) and bounded inputs. No tool deletes data.

## Limits and reliability

- **Rate limit:** 120 requests a minute per client. Past that, the server answers with HTTP 429 and a `Retry-After` header.
- **Input limits:** wishes up to 280 characters, reflections up to 1,000, names up to 60.
- **Status:** [`/api/health`](https://seven-waves.vercel.app/api/health) reports version, transport and storage health as JSON.
- **Storage:** Upstash Redis, served over HTTPS from Vercel.

**Prompt:** `seven_waves_ritual` runs the guided New Year's ritual end to end.
**Resources:** `board://{ritual_id}` (board and wave status as JSON) and `wishes://{ritual_id}` (the seven wishes as text).

<p align="center">
  <img src="docs/images/board.jpg" width="860" alt="A Seven Waves board" />
</p>

## Ask

Every board page has an **Ask this board** box. It answers questions like *"Which wave is quietest?"* from the board's own data, or with Claude when `ANTHROPIC_API_KEY` is set.

## Security and privacy

Report security issues privately through [GitHub security advisories](https://github.com/elizabethxuu/sevenwaves/security) rather than a public issue. See the [Security page](https://seven-waves.vercel.app/legal/security).


Seven Waves stores the name and year you give, your wishes, the composed board and your reflections. There are no accounts and no tracking. Each board is public to anyone with its link and kept out of search engines, so keep private details out of your wishes. See the [Privacy Policy](https://seven-waves.vercel.app/legal/privacy) and [Terms of Use](https://seven-waves.vercel.app/legal/terms).

## Run it yourself

The app lives in [`seven-waves/`](seven-waves).

```bash
cd seven-waves
npm install
npm run dev   # MCP endpoint at http://localhost:3000/api/mcp
```

Without Redis credentials, rituals are kept in memory. To deploy on Vercel, set the project's Root Directory to `seven-waves` and add **Upstash Redis** from the Vercel Marketplace.

| Variable | Required | Purpose |
| --- | --- | --- |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Yes, in production | Stores rituals and boards |
| `ANTHROPIC_API_KEY` | No | Lets Claude write answers in Ask |
| `CONTACT_EMAIL` | No | Shown on the Privacy and Accessibility pages |
| `SITE_URL` | No | Overrides the public URL used in board links |

**Stack:** Next.js 15 · [`mcp-handler`](https://www.npmjs.com/package/mcp-handler) · MCP TypeScript SDK v2 · Zod · Upstash Redis

## Disclaimer

Seven Waves is an independent project. It is not made, endorsed or sponsored by Anthropic. Claude is a trademark of Anthropic, used here only to describe what Seven Waves works with. Boards and answers are generated with AI for reflection and inspiration, and are not professional advice.

© 2026 Seven Waves · [MIT License](LICENSE)
