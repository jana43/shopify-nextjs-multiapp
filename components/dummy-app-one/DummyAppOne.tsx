// components/dummy-app-one/DummyAppOne.tsx — Server Component
//
// Root of the `dummy-app-one` cell, rendered by the catch-all router. It owns:
//  1. Auth — validate the App Bridge session token (with this app's own Shopify
//     client) before rendering anything; bounce to OAuth when it's missing.
//  2. Navigation — the server-rendered `<s-app-nav>` shown in the admin.
//  3. Nested routing — pick the sub-page from the remaining path segments.
import { redirect, notFound } from "next/navigation";
import { getAppCell } from "@/lib/shared/appRegistry";
import { validateSessionToken } from "@/lib/shared/validateSessionToken";
import { AppHome } from "@/components/dummy-app-one/AppHome";
import { Settings } from "@/components/dummy-app-one/Settings";

interface DummyAppOneProps {
  /** Path segments after the app name, e.g. `["settings"]` for `/dummy-app-one/settings`. */
  subpath: string[];
  idToken?: string;
  shop?: string;
}

export async function DummyAppOne({ subpath, idToken, shop }: DummyAppOneProps) {
  const cell = await getAppCell("dummy-app-one");
  if (!cell) notFound();

  const session = await validateSessionToken(cell.shopify, idToken);
  if (!session) {
    const sanitizedShop = shop
      ? cell.shopify.utils.sanitizeShop(shop, true)
      : null;
    if (!sanitizedShop) {
      return (
        <s-page heading="Dummy App One">
          <s-banner tone="critical">
            <s-text>Open this app from the Shopify admin.</s-text>
          </s-banner>
        </s-page>
      );
    }
    redirect(`/dummy-app-one/api/auth?shop=${sanitizedShop}`);
  }

  return (
    <>
      <s-app-nav>
        <s-link href="/dummy-app-one" rel="home">
          Home
        </s-link>
        <s-link href="/dummy-app-one/settings">Settings</s-link>
      </s-app-nav>
      {renderPage(subpath)}
    </>
  );
}

// In-app router: map the remaining path segments to a sub-page.
function renderPage(subpath: string[]) {
  switch (subpath.join("/")) {
    case "":
      return (
        <s-page heading="Dummy App One">
          <AppHome />
        </s-page>
      );
    case "settings":
      return (
        <s-page heading="Settings">
          <Settings />
        </s-page>
      );
    default:
      notFound();
  }
}
