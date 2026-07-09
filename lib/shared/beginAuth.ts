import type { AppCell } from "./appRegistry";

/**
 * Start the OAuth grant for an app cell: validate the shop and redirect to
 * Shopify's permission screen. Shared by the catch-all API router.
 */
export async function beginAuth(
  cell: AppCell,
  request: Request,
): Promise<Response> {
  const shop = new URL(request.url).searchParams.get("shop");
  if (!shop) {
    return new Response("Missing ?shop query parameter", { status: 400 });
  }

  const sanitizedShop = cell.shopify.utils.sanitizeShop(shop, true);
  if (!sanitizedShop) {
    return new Response("Invalid shop domain", { status: 400 });
  }

  // With the web-api adapter, `begin` returns a redirect Response ready to send.
  // `isOnline: true` requests an online (per-user) access token that expires
  // (~24h) and carries `onlineAccessInfo`, rather than a long-lived offline token.
  return cell.shopify.auth.begin({
    shop: sanitizedShop,
    callbackPath: cell.callbackPath,
    isOnline: true,
    rawRequest: request,
  });
}
