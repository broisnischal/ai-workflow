# Reference

## MCP Registry query examples

```bash
bun .agents/skills/mcp-discovery-skill-forge/scripts/registry-search.ts --search filesystem --limit 20
bun .agents/skills/mcp-discovery-skill-forge/scripts/registry-search.ts --search github --version latest
bun .agents/skills/mcp-discovery-skill-forge/scripts/registry-search.ts --updated-since 2025-08-07T13:15:04.280Z
```

## Context7 flow for framework-skill generation

Use full user request as the query:

```bash
npx ctx7@latest library "TanStack Start" "create an essential skill for tanstack start in this repo"
npx ctx7@latest docs "/tanstack/start" "routing, loaders, server functions, deployment checklist"
```

If Context7 returns multiple IDs, pick the best match by official naming, relevance, and snippet quality.

## Generated framework skill checklist

- Add frontmatter (`name`, `description` with "Use when ...")
- Keep `SKILL.md` concise and action-first
- Include canonical commands
- Add `REFERENCE.md` only for advanced details
- Add script helpers only for deterministic repetitive tasks

## Cursor MCP install guidance

When user asks to install an MCP:

1. Confirm whether they want project-scoped or user-scoped setup.
2. Ask for required credentials/secrets.
3. Add/verify server config in their Cursor MCP settings.
4. Validate by checking server tool descriptors are present and callable.
