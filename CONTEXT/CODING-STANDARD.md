# Coding Standards

These rules keep every app cell consistent. Read [PROJECT-STRUCTURE.md](./PROJECT-STRUCTURE.md) first for where things live; this doc covers *how* to write them.

## Server vs. client components

- **Default to Server Components.** Every parent/page component is a Server Component unless it needs interactivity.
- **Use Client Components only when the UI needs interaction** — event handlers, local UI state, effects, browser APIs. Mark them with `"use client"` and keep them as small leaves in the tree.
- Push `"use client"` as far down the tree as possible so the interactive part is isolated and the rest stays server-rendered.

```tsx
// components/app-one/Home.tsx  — Server Component (no "use client")
import { ProductList } from "@/components/app-one/ProductList";
import { getProducts } from "@/lib/app-one/getProducts";

export async function Home() {
  const products = await getProducts();
  return <ProductList products={products} />;
}
```

```tsx
// components/app-one/SaveButton.tsx  — Client Component (needs interaction)
"use client";

import { useState } from "react";

export function SaveButton() {
  const [saving, setSaving] = useState(false);
  return <button onClick={() => setSaving(true)}>{saving ? "Saving…" : "Save"}</button>;
}
```

## One thing per file

- **One component per file**, one export. Do not stack multiple components in a single file.
- **One function per file** for helpers/utilities.
- A page component holds **only a tree of imported components** — no large inline blocks. Compose, don't cram.

```tsx
// ✅ Good — page composes external components only
export default function AppOnePage() {
  return (
    <Page>
      <ProductFilters />
      <ProductList />
      <Pagination />
    </Page>
  );
}

// ❌ Bad — everything inlined in one file
export default function AppOnePage() {
  return (
    <div>
      {/* 200 lines of filters, list, pagination markup… */}
    </div>
  );
}
```

## The app root component

Each cell has exactly one root component — `components/app-name/AppName.tsx` — rendered by the shared router. It's the cell's entry point and owns three concerns, in order:

1. **Auth** — validate the App Bridge session token with the cell's own Shopify client; redirect to `/<app>/api/auth` when it's missing.
2. **Nav** — render the server-side `<s-app-nav>` for the Shopify admin.
3. **In-app routing** — switch on `subpath` to render the matching sub-page component.

```tsx
// components/app-one/AppOne.tsx — Server Component (cell root)
import { redirect, notFound } from "next/navigation";
import { shopify } from "@/lib/app-one/shopify";
import { validateSessionToken } from "@/lib/shared/validateSessionToken";
import { Home } from "@/components/app-one/Home";
import { Settings } from "@/components/app-one/Settings";

interface AppOneProps {
  subpath: string[]; // path after the app name, e.g. ["settings"]
  idToken?: string;
  shop?: string;
}

export async function AppOne({ subpath, idToken, shop }: AppOneProps) {
  const session = await validateSessionToken(shopify, idToken);
  if (!session) {
    const sanitizedShop = shop ? shopify.utils.sanitizeShop(shop, true) : null;
    if (!sanitizedShop) return <s-banner tone="critical"><s-text>Open this app from the Shopify admin.</s-text></s-banner>;
    redirect(`/app-one/api/auth?shop=${sanitizedShop}`);
  }

  return (
    <>
      <s-app-nav>
        <s-link href="/app-one" rel="home">Home</s-link>
        <s-link href="/app-one/settings">Settings</s-link>
      </s-app-nav>
      {renderPage(subpath)}
    </>
  );
}

// In-app router: map the remaining segments to a sub-page. A small, local,
// non-exported routing helper like this is the sole allowed exception to
// "one component per file" — it selects components, it isn't one.
function renderPage(subpath: string[]) {
  switch (subpath.join("/")) {
    case "":         return <s-page heading="App One"><Home /></s-page>;
    case "settings": return <s-page heading="Settings"><Settings /></s-page>;
    default:         notFound();
  }
}
```

- **Nav links use absolute paths** (`/app-one/settings`), not client-side router state — navigation is real Next.js navigation back through the router.
- **Sub-pages are ordinary components** under `components/app-name/`, one per file, composed as usual. They are not route files.

## Database access via helpers

- All DB logic lives in helper functions under `lib/app-name/` — never query the database directly inside a component.
- One helper function per file, scoped to its app.

```ts
// lib/app-one/getProducts.ts  — one function, one file
import { db } from "@/db";
import { products } from "@/db/models/app-one/products";

export async function getProducts() {
  return db.select().from(products);
}
```

## Reuse

- Reuse existing components and helpers as much as possible before writing new ones.
- If logic is shared across apps, extract it rather than copy-pasting into each app folder.

## State — Zustand only

- **Use [Zustand](https://zustand.docs.pmnd.rs/) for all state management.** Do **not** reach for ad-hoc `useState` to hold app/shared state (local UI-only state in a leaf component is the sole exception).
- Stores live under `stores/app-name/`, one store per file.

```ts
// stores/app-one/useCartStore.ts
import { create } from "zustand";

interface CartState {
  items: string[];
  add: (id: string) => void;
}

export const useCartStore = create<CartState>((set) => ({
  items: [],
  add: (id) => set((state) => ({ items: [...state.items, id] })),
}));
```

## UI — Shopify Polaris web components

- Build the UI with the **latest Shopify [Polaris web components](https://shopify.dev/docs/api/app-home/using-polaris-components)** for both server-side and client-side rendering.
- Prefer Polaris web components over hand-rolled markup wherever a suitable component exists.

```tsx
// Compose UI from Polaris web components
export function ProductList({ products }: { products: Product[] }) {
  return (
    <s-page heading="Products">
      <s-section>
        {products.map((p) => (
          <s-text key={p.id}>{p.title}</s-text>
        ))}
      </s-section>
    </s-page>
  );
}
```

## App Bridge

App Bridge needs two things server-rendered before the app hydrates: the CDN **script** and the per-app **`shopify-api-key` meta tag**. Both are already wired up in the shared router — you don't add them per app.

- The **script** is rendered once in `app/[app]/layout.tsx` (shared by every cell):

```tsx
// app/[app]/layout.tsx  — Server Component renders the App Bridge script
export default function AppCellLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script src="https://cdn.shopify.com/shopifycloud/app-bridge.js" />
      {children}
    </>
  );
}
```

- The **`shopify-api-key`** is rendered per-app by the router's `generateMetadata`, which looks the key up in the registry by app name:

```tsx
// app/[app]/[[...rest]]/page.tsx
export async function generateMetadata({ params }): Promise<Metadata> {
  const { app } = await params;
  const apiKey = getAppCell(app)?.apiKey;
  return apiKey ? { other: { "shopify-api-key": apiKey } } : {};
}
```
