# Changelog

All notable changes to Seven Waves. Versions follow [Semantic Versioning](https://semver.org).

## 1.1.0 · December 2026

- **Real photos:** `compose_board` finds an openly licensed photo for each wave on Openverse, shown with creator and license. `photo_url` uses the person's own photo; `photos: false` keeps a board abstract.
- **Monthly wave checks:** every board has a calendar file (`calendar_url`) with a reminder on the 1st of each month that links straight to a check-in.
- **The board inside the chat:** `share_board`, `compose_board` and `evolve_board` render an interactive board in hosts that support MCP Apps, such as Claude on the web and desktop.
- `glama.json` for directory listing.

## 1.0.0 · December 2026

The first public release.

- **The ritual:** `start_ritual`, `cast_wish`, `compose_board` and `share_board` turn seven New Year's wishes into an editorial vision board at its own link.
- **All year:** `reflect`, `wave_check`, `next_tide` and `evolve_board` log progress, find quiet wishes and suggest one small next step.
- **Coming back:** every ritual gets a recovery phrase, and `find_my_ritual` brings it back in any chat. `recovery_phrase` adds one to early rituals.
- **Private by design:** board links use a public share id, so a shared board can't be changed or deleted. Changes need the private `ritual_id`. `delete_ritual` removes everything and needs `confirm: "delete"`.
- **For MCP clients:** 12 tools with annotations, structured results (`outputSchema` and `structuredContent`) on five of them, the `seven_waves_ritual` prompt, `board://` and `wishes://` resources, server and tool icons, and one-click install for Cursor and VS Code.
- **Reliability:** 120 requests a minute per client, `/api/health`, an end-to-end test suite in CI and an hourly uptime check.
- **Discovery:** per-page canonical URLs, structured data, `llms.txt`, docs, and the official MCP Registry listing `app.sevenwaves/seven-waves`.
