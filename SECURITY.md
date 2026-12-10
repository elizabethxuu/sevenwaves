# Security policy

## Supported versions

Only the live server at `https://sevenwaves.app/api/mcp` and the latest release on `main` receive fixes.

## Reporting a vulnerability

Please report security issues privately through [GitHub security advisories](https://github.com/elizabethxuu/sevenwaves/security/advisories/new). Don't open a public issue.

Include what you found, how to reproduce it and what it could affect. You'll get a reply within a week, and a fix or a plan as soon as the issue is confirmed.

## How Seven Waves is built

- Served only over HTTPS from Vercel, with data stored in Upstash Redis.
- No accounts, passwords or payment details are collected.
- Every tool input has a length limit, and requests are rate limited per client.
- Every tool declares MCP annotations. The one destructive tool, `delete_ritual`, needs an explicit confirmation.
- Ritual ids are long and random. Anyone who has a board's link can view that board, so wishes should never contain private details.

More detail is on the [Security page](https://sevenwaves.app/legal/security).
