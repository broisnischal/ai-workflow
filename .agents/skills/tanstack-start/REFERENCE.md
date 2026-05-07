# Reference

## Docs source

Context7 library used: `/websites/tanstack_start_framework_react`

Query used:

`create the proper skill for tanstack start covering setup, routing, loaders, server functions, middleware, deployment checklist`

Additional official reference source used:

- `bunx @tanstack/cli@latest search-docs "createServerFn middleware invalidation revalidate loader" --library start --json`
- `bunx @tanstack/cli@latest doc start framework/react/guide/middleware --json`

## Core architecture mental model

- **Router owns page-level data contracts** through file routes and loaders.
- **Server functions own privileged operations** and runtime validation boundaries.
- **Middleware owns cross-cutting concerns** (auth, context, logging, observability).
- **Invalidation owns post-mutation coherence** for loader-backed data.

## Route loading patterns

### Project bootstrap

```bash
pnpx create-start-app movie-discovery
cd movie-discovery
pnpm i
pnpm dev
```

For this repository, prefer equivalent Bun commands after scaffolding.

### File routes + loaders (canonical)

Use route modules with `createFileRoute(...)` and place route data needs in a `loader`.

Loader freshness controls:

- `staleTime`: how long loaded data is considered fresh
- `gcTime`: how long inactive loader data remains in cache

Practical guidance:

- Validate path/search inputs before data access.
- Keep loader return shape stable to reduce component churn.
- Co-locate route-specific loading concerns in route module instead of scattering calls across components.

## Fetching decision matrix

Use this quick matrix when choosing loading strategy:

- **Route-required data** -> route loader
- **Shared cache-heavy view data** -> loader + TanStack Query integration
- **Non-blocking enhancement data** -> client-side fetch pattern

Avoid:

- Dual fetching same resource in loader + `useEffect`
- Resource ownership ambiguity across route/component boundaries

## Server function patterns

Server functions should:

1. Declare method with `createServerFn(...)`
2. Validate input
3. Apply middleware
4. Keep handler typed and focused on domain logic

Representative shape:

```tsx
export const createPost = createServerFn({ method: 'POST' })
  .validator(z.object({ title: z.string().min(1) }))
  .middleware([authMiddleware])
  .handler(async ({ data, context }) => {
    return db.posts.create({ title: data.title })
  })
```

For read functions:

- Prefer idempotent GET-like server functions for route loaders.
- Return only fields needed by caller.

For write functions:

- Validate mutation input aggressively.
- Return either resource delta or minimal success payload.
- Trigger invalidation from caller after success.

## Middleware model

TanStack Start middleware supports separate client and server branches:

- Client branch: add request headers/session material
- Server branch: verify identity and attach typed request context

Use this to keep authentication and authorization consistent.

Important details from docs:

- Request middleware affects server requests broadly (SSR/server routes/server functions).
- Function middleware is a specialized subset with `.client()`, `.server()`, and input validation chaining.
- Middleware is composable and ordered; later layers can override values from earlier layers.

### Security boundary rule

- Route guards (`beforeLoad`) handle navigation experience.
- Server-function middleware handles real data/API protection.
- Never rely only on route guard for privileged server operations.

## Mutation and revalidation

After write success, invalidate route data that may now be stale.

Why:

- Keeps loader-backed UI coherent without duplicating local reconciliation logic.
- Preserves router-centric data ownership model.

When to use fine-grained local optimistic updates:

- only when the domain is simple and reconciliation cost is low
- still keep a robust invalidation fallback path

## Practical checklist for this repo

- Align route and server-function changes with existing TanStack Start patterns in codebase.
- Keep runtime validation at network boundaries.
- Use middleware for cross-cutting concerns (auth/context), not duplicate per-route checks.
- Verify behavior with `bun run lint` and `bun test`, then smoke test affected routes.

## Production readiness checklist

- Confirm server-only secrets are accessed only in server-safe execution paths.
- Confirm loader logic is safe in isomorphic execution context.
- Confirm error boundaries cover loader and server-function failures.
- Confirm pending/loading states are explicit and non-jarring.
- Confirm middleware chain order reflects auth -> authorization -> domain logic.
