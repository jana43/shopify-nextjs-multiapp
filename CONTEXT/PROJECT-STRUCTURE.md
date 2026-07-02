# Project Structure

This repository is a scaffold for building **multiple Shopify apps inside a single codebase** — a "cells" architecture. Each app lives in its own isolated cell, but shares one build, one dependency tree, and one database server.

The goal: add a new Shopify app without spinning up a new project. Everything an app needs (routes, components, data models) is grouped under a predictable, per-app namespace.

## Core idea

Routing is **centralized** — a single dynamic router serves every app (see [Routes](#routes--app)). Everything else is **scoped by the app's name**, each under a folder named after the app:

- `components/` — UI components (including the app's root component)
- `lib/` — helpers, and the app's Shopify client
- `db/models/` — database schema and migrations

Each app is then wired into the shared router with one registry entry and one `switch` `case`. Keeping the same app name across every folder makes it easy to find, add, or remove an app cleanly.

## Routes — `app/`

There are **no per-app route folders**. Every app cell is served by a **single dynamic router** built on one catch-all segment. Adding an app never means adding route files — you register the app once (see [the app registry](#the-app-registry)) and add one `case` to the router switch.

```
app/
  page.tsx                  # /  — marketing landing (not an app cell)
  [app]/
    layout.tsx              # App Bridge CDN <script> (SSR), shared by every cell
    [[...rest]]/
      page.tsx              # the app-cell router (see below)
    api/
      auth/
        route.ts            # dynamic OAuth start    → /<app>/api/auth
        callback/
          route.ts          # dynamic OAuth callback → /<app>/api/auth/callback
```

**The two dynamic segments:**

- `[app]` — the **app name**, the first URL segment (`/dummy-app-one`, `/dummy-app-two`, …).
- `[[...rest]]` — an **optional catch-all** for the app's own nested path. `/dummy-app-one` → `rest = undefined`; `/dummy-app-one/settings` → `rest = ["settings"]`.

**The router** — `app/[app]/[[...rest]]/page.tsx` — is a Server Component that switches on `[app]` and renders that app's **root component**, forwarding the remaining `rest` as `subpath` plus the App Bridge `id_token`/`shop` from `searchParams`. Its `generateMetadata` renders the correct per-app `shopify-api-key` meta tag (looked up in the registry).

```tsx
switch (app) {
  case "dummy-app-one":
    return <DummyAppOne subpath={subpath} idToken={id_token} shop={shop} />;
  case "dummy-app-two":
    return <DummyAppTwo subpath={subpath} idToken={id_token} shop={shop} />;
  default:
    notFound();
}
```

**Nested pages are not route files.** Each app's root component owns its own in-app routing: it validates the session, renders the server-side `<s-app-nav>`, and switches on `subpath` to pick a sub-page component. See [Components](#components--components).

**Auth is dynamic too.** The `[app]/api/auth` handlers resolve the app from the path via the registry, so all cells share one pair of OAuth route handlers. URLs stay per-app (`/dummy-app-one/api/auth/callback`), which is what each app registers in its TOML.

> The `[app]` segment matches any single first segment, so unknown apps fall through to `notFound()`. The `/` marketing page is a normal `app/page.tsx` and is **not** part of a cell.

## Components — `components/`

App-specific components are grouped by the same app name, so it's always clear which app a component belongs to. Each cell has **one root component** — `components/app-name/AppName.tsx` (PascalCase of the app name) — which the router renders. The root component is the cell's entry point: it validates auth, renders the nav, and dispatches to sub-page components based on `subpath`.

```
components/
  app-one/
    AppOne.tsx        # root component — auth + <s-app-nav> + sub-page switch
    Home.tsx          # sub-page for /app-one
    Settings.tsx      # sub-page for /app-one/settings
    <shared bits>.tsx

  app-two/
    AppTwo.tsx
    ...
```

The root component receives `{ subpath, idToken, shop }` from the router and:

1. **Auth** — validates the App Bridge session token with the cell's own Shopify client; redirects to `/<app>/api/auth` when it's missing.
2. **Nav** — renders the server-side `<s-app-nav>` shown in the Shopify admin.
3. **In-app routing** — switches on `subpath` to render the matching sub-page (empty → home, `["settings"]` → settings, else `notFound()`).

## Database — `db/`

There is **a single database server connection** for the whole project, using **Postgres with [Drizzle](https://orm.drizzle.team/)**. Connection setup lives once at the top of `db/`.

Although the connection is shared, each app owns its **own schema** — its models and migrations are kept in a per-app folder so apps stay isolated at the data layer.

```
db/
  <connection files>     # single shared Postgres/Drizzle connection

  models/
    app-one/
      <schema files>      # Drizzle table/model definitions
    app-two/
      <schema files>

  migrations/
    app-one/
      <migration files>   # generated SQL / Drizzle migrations
    app-two/
      <migration files>
```

Migrations follow the **same per-app layout as models** — one folder per app, named after the app. Models and migrations are kept in parallel directories so each app's schema and its migration history line up under the same `app-name`.

## Helper functions — `lib/`

Shared utilities and helper functions follow the same per-app approach. Each app keeps its own helpers under a folder named after the app, so logic stays scoped to the app that uses it.

```
lib/
  app-one/
    <helper files>       # utilities scoped to app-one
  app-two/
    <helper files>
  shared/
    <cross-app helpers>  # logic shared by every cell (see below)
```

Code used by more than one cell lives in `lib/shared/` instead of being copy-pasted per app — e.g. session-token validation and the app registry.

## The app registry

`lib/shared/appRegistry.ts` is the **single source of truth** that maps an app name to its cell's server-side pieces. It's how the shared, dynamic routes stay generic: the router and the `[app]/api/auth` handlers look an app up by name instead of importing each cell directly.

```ts
export interface AppCell {
  shopify: Shopify;                              // app's own API client + credentials
  apiKey: string;                                // → App Bridge `shopify-api-key` meta
  callbackPath: string;                          // OAuth redirect path (in the app's TOML)
  appHome: string;                               // where the merchant lands post-auth
  storeSession: (session: Session) => Promise<void>; // persists to this app's DB model
}

export function getAppCell(app: string): AppCell | null { /* registry[app] ?? null */ }
```

Only **server-side** per-app entry points belong here. View components stay out of the registry — the router selects them with an explicit `switch` so React components never leak into the auth route's bundle.

**To add an app:** create its `lib/app-name/*`, `components/app-name/*`, and DB model, add one entry to the registry, and add one `case` to the router switch. No new route files.

## State — `stores/`

Client-side state uses [Zustand](https://zustand.docs.pmnd.rs/). Stores follow the same per-app approach — each app keeps its own stores under a folder named after the app.

```
stores/
  app-one/
    <store files>        # Zustand stores scoped to app-one
  app-two/
    <store files>
```

## Types — `types/`

TypeScript types and interfaces follow the same per-app approach — each app keeps its own types under a folder named after the app.

```
types/
  app-one/
    <type files>         # types/interfaces scoped to app-one
  app-two/
    <type files>
```

## Summary

| Concern      | Location                        | Scoping                                        |
| ------------ | ------------------------------- | ---------------------------------------------- |
| Routing      | `app/[app]/[[...rest]]/page.tsx` | One dynamic router for all apps → `/<app>/...` |
| Root + pages | `components/app-name/AppName.tsx` | Root component per app + its sub-pages        |
| App registry | `lib/shared/appRegistry.ts`     | One entry per app (server-side pieces)         |
| Data models  | `db/models/app-name/`           | Folder per app, shared connection              |
| Migrations   | `db/migrations/app-name/`       | Folder per app, mirrors models                 |
| Helpers      | `lib/app-name/` (+ `lib/shared/`) | Folder per app; cross-app code in `shared/`   |
| State        | `stores/app-name/`              | Folder per app (Zustand)                       |
| Types        | `types/app-name/`               | Folder per app                                 |

> **Convention:** use the same `app-name` everywhere. One name → one app cell across the router `case`, components, registry entry, models, migrations, helpers, stores, and types.

## Import alias — `@/`

The project uses the `@/*` path alias, which maps to the repository root (configured in `tsconfig.json`: `"@/*": ["./*"]`). Always import via `@/` rather than long relative paths (`../../..`).

Because the alias points at the root, every top-level folder is reachable the same way:

```ts
import { ProductList } from "@/components/app-one/ProductList";
import { getProducts } from "@/lib/app-one/getProducts";
import { useCartStore } from "@/stores/app-one/useCartStore";
import { products } from "@/db/models/app-one/products";
import type { Product } from "@/types/app-one/product";
import { db } from "@/db";
```

| Folder        | Import prefix              |
| ------------- | -------------------------- |
| Components    | `@/components/app-name/`   |
| Helpers       | `@/lib/app-name/`          |
| State         | `@/stores/app-name/`       |
| Types         | `@/types/app-name/`        |
| Models        | `@/db/models/app-name/`    |
| DB connection | `@/db`                     |
