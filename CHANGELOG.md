# Changelog

All notable changes to Seven Waves. Versions follow [Semantic Versioning](https://semver.org).

## 1.4.2 · December 2026

- Search: each page now has its own canonical URL, description and link preview. Before, every page pointed its canonical URL at the homepage.
- Structured data: SoftwareApplication, Organization and WebSite on the homepage, TechArticle on the docs.
- The old seven-waves.vercel.app pages redirect to sevenwaves.app. `/api/mcp` still works on both.
- Fonts are self-hosted, so pages draw sooner. Stable sitemap dates, a PNG app icon and `/llms.txt` for AI search.
- Darker secondary text and docs links for WCAG AA contrast.
- Docs: why Seven Waves, capabilities, coming back with a recovery phrase, and the official registry name.
- Clearer descriptions for `get_ritual`, `reflect` and `wave_check`. No tool names, inputs or behavior changed.

## 1.4.1 · December 2026

- Registry listing and README now credit Elizabeth Xu.

## 1.4.0 · December 2026

- Recovery phrases: every ritual gets four words and a number, and the new `find_my_ritual` tool brings it back in any chat. `recovery_phrase` creates one for rituals made before 1.4.
- Board links now use a separate public share id. Viewing a board no longer reveals the private ritual id, so a shared link can't be used to change or delete it. Boards made before 1.4 keep their old links.
- Structured results (`outputSchema` and `structuredContent`) on `start_ritual`, `find_my_ritual`, `share_board`, `get_ritual` and `wave_check`.
- Server and tool icons, a server title and website in `initialize`, and an icon in the registry listing.
- Anonymous usage counts in `/api/health`, Vercel Web Analytics (no cookies) and an hourly uptime check in GitHub Actions.

## 1.3.0 · December 2026

- Added `delete_ritual`, so anyone can permanently delete their wishes, board, reflections and tides. It is marked `destructiveHint` and needs `confirm: "delete"`.
- Opening the server address in a browser now redirects to the docs page instead of hanging. The unused standalone GET stream answers `405` right away.
- One-click install buttons for Cursor and VS Code.
- End-to-end test suite (`npm test`) and GitHub Actions CI.
- Wording across the site now covers every MCP client, not only Claude.
- Moved to the `sevenwaves.app` domain. `seven-waves.vercel.app` still works.

## 1.2.0 · December 2026

- Words reveal as you scroll. New backgrounds for the Ask and Connect sections.
- Rate limiting (120 requests a minute per client), `/api/health` status endpoint and a Security page.
- Link previews, sitemap, robots rules and a 404 page.

## 1.1.0 · December 2026

- Spiral wave mark, docs page, MCP tool annotations, Ask box and legal pages.

## 1.0.0 · December 2026

- First release: start a ritual, cast seven wishes, compose and share a board, reflect, check in and evolve it through the year.
