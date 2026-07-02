// components/dummy-app-two/DummyAppTwo.tsx — Server Component
//
// Root of the `dummy-app-two` cell, rendered by the catch-all router. It owns:
//  1. Auth — validate the App Bridge session token (with this app's own Shopify
//     client) before rendering anything; bounce to OAuth when it's missing.
//  2. Navigation — the server-rendered `<s-app-nav>` shown in the admin.
//  3. Nested routing — pick the sub-page from the remaining path segments.
import { redirect, notFound } from "next/navigation";
import { getAppCell } from "@/lib/shared/appRegistry";
import { validateSessionToken } from "@/lib/shared/validateSessionToken";
import { AppHome } from "@/components/dummy-app-two/AppHome";
import { Settings } from "@/components/dummy-app-two/Settings";

interface DummyAppTwoProps {
  /** Path segments after the app name, e.g. `["settings"]` for `/dummy-app-two/settings`. */
  subpath: string[];
  idToken?: string;
  shop?: string;
}

export async function DummyAppTwo({ subpath, idToken, shop }: DummyAppTwoProps) {
  const cell = await getAppCell("dummy-app-two");
  if (!cell) notFound();

  const session = await validateSessionToken(cell.shopify, idToken);
  if (!session) {
    const sanitizedShop = shop
      ? cell.shopify.utils.sanitizeShop(shop, true)
      : null;
    if (!sanitizedShop) {
      return (
        <s-page heading="Dummy App Two">
          <s-banner tone="critical">
            <s-text>Open this app from the Shopify admin.</s-text>
          </s-banner>
        </s-page>
      );
    }
    redirect(`/dummy-app-two/api/auth?shop=${sanitizedShop}`);
  }

  return (
    <>
      <s-app-nav>
        <s-link href="/dummy-app-two" rel="home">
          Home
        </s-link>
        <s-link href="/dummy-app-two/settings">Settings</s-link>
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
        <s-page heading="Dummy App Two">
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
