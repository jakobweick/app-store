# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

- `npm run dev`: dev server on http://localhost:3000
- `npm run api`: json-server mock API on http://localhost:3001, serving `src/app/_data/db.json`. `/fetch-data` needs it running (override the URL with `ORDERS_API_URL`)
- `npm run build` / `npm run start`: production build, then serve it
- `npm run lint`: ESLint (flat config in `eslint.config.mjs`)
- `npx next typegen && npx tsc --noEmit`: type check. `typegen` creates the global route types (`LayoutProps<"/">` etc.), which are used without imports

No test runner is configured. Use npm (`package-lock.json` is committed).

## Architecture

Next.js 16 App Router with React 19, under `src/app`; `@/*` maps to `src/*`. The code is still essentially the Create Next App starter (the README is the stock one).

Settings in `next.config.ts` that change how code must be written:

- `cacheComponents: true`: data fetching is dynamic by default and caching is opt-in via `"use cache"` (with `cacheLife` / `cacheTag`). Routes prerender a static shell and stream the dynamic parts, so uncached or request-time data needs a `<Suspense>` boundary. The `runtime` route segment config is not supported. Client navigation keeps previous routes mounted in `<Activity>`, so component state survives navigating away and back.
- `partialPrefetching: true`: links prefetch only the static parts of a route; set `prefetch={true}` on a `<Link>` to fetch more.

Tailwind CSS 4 runs through the `@tailwindcss/turbopack` loader declared in `turbopack.rules`, not through PostCSS. There is no `postcss.config` or `tailwind.config`; theme tokens live in the `@theme` block of `src/app/globals.css`, and dark mode follows `prefers-color-scheme`.
