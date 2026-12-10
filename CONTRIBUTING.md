# Contributing to Seven Waves

Thanks for helping. Bug reports, ideas and pull requests are all welcome.

## Report a bug or suggest an idea

Open an [issue](https://github.com/elizabethxuu/sevenwaves/issues) with what you expected, what happened and which MCP client you used. For security problems, follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

## Run it locally

```bash
cd seven-waves
npm install
npm run dev          # http://localhost:3000, MCP endpoint at /api/mcp
```

Rituals are kept in memory unless `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are set.

## Before you open a pull request

```bash
npm run typecheck
npm run build
npm start &          # serves the build on port 3000
npm test             # end-to-end checks of every tool, the prompt and the resources
```

CI runs the same steps on every pull request.

## Guidelines

- Keep the tool count small and each tool focused. New tools need MCP annotations and bounded inputs.
- Never store more than the ritual needs, and keep boards free of tracking.
- Avoid em dashes in user-facing copy.
- Add a line to [CHANGELOG.md](CHANGELOG.md) for anything people will notice.

By contributing, you agree that your work is released under the [MIT License](LICENSE).
