# Seven Waves

In Rio on New Year's Eve, people wear white, walk into the ocean at midnight, and jump seven waves, one wish for each.

Seven Waves is an MCP server that lets Claude turn those seven wishes into an editorial vision board, then keeps them alive all year: you log reflections, get monthly check-ins, and watch the board evolve as wishes are lived.

## What's inside

**Tools: the ritual**
- `start_ritual`: begin a ritual for a year (returns a `ritual_id`)
- `cast_wish`: record the wish for wave 1–7, in your own words
- `compose_board`: Claude art-directs the board (headlines, words, palette, imagery)
- `share_board`: public link plus a preview image for LinkedIn
- `get_ritual`: read the ritual back

**Tools: the year**
- `reflect`: log a moment against a wish; that wave grows more vivid on the board
- `wave_check`: monthly status across all seven waves (moving, quiet, lived)
- `next_tide`: finds the quietest wave and commits one small action for the week
- `evolve_board`: refreshes the living board and lets a wish's wording change over time

**Prompt**
- `seven_waves_ritual`: a one-click guided New Year's ritual

**Resources**
- `board://{ritual_id}`: the board and wave status as JSON
- `wishes://{ritual_id}`: the seven wishes, so they stay in Claude's context

**Pages**
- `/`: landing page
- `/board/[id]`: the living vision board
- `/board/[id]/opengraph-image`: preview image for sharing

## Stack

Next.js 15 · `mcp-handler` (Vercel) · MCP TypeScript SDK v2 · Zod · Upstash Redis

## Run locally

```bash
npm install
npm run dev
```

The MCP endpoint is `http://localhost:3000/api/mcp`. Without Redis credentials it stores rituals in memory, which is fine for testing but resets on restart.

## Deploy to Vercel

1. Push this folder to a GitHub repo named `seven-waves`.
2. In Vercel, import the repo (framework: Next.js; no settings to change).
3. In the project's **Storage** tab, add **Upstash Redis** from the Marketplace and connect it. It sets the env vars for you.
4. Redeploy. Your MCP URL is `https://seven-waves.vercel.app/api/mcp` (or whatever domain Vercel gives you).

## Connect it to Claude

In Claude, go to **Settings → Connectors → Add custom connector**, paste your MCP URL, and save. Then start a chat and either pick the **Seven Waves** prompt or say:

> Let's do Seven Waves for 2027. I'm in Rio.

## Notes

- Boards are public to anyone with the link; ritual ids are random and unguessable, but don't put anything private in a wish.
- There's no login. It's built as a personal tool. Adding OAuth is the next step if you want other people to use it.

## Ask (AI lookup)

Every board has an "Ask this board" box (`/api/ask`). Without any setup it answers from the board's own data, such as the quietest wave, the most lived wish, or the wave a question is about. To have Claude write the answers, add `ANTHROPIC_API_KEY` in Vercel's environment variables (optionally `ANTHROPIC_MODEL`). The homepage box opens Claude with the prompt filled in.
