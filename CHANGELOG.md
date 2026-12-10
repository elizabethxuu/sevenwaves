# Changelog

All notable changes to Seven Waves. Versions follow [Semantic Versioning](https://semver.org).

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
