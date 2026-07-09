import type { AppCell } from "./appRegistry";

/**
 * Complete the OAuth callback for an app cell: exchange the code for an online
 * (expiring, per-user) token, persist the session, and redirect to the embedded
 * app home. Shared by the catch-all API router.
 */
export async function handleAuthCallback(
  cell: AppCell,
  request: Request,
): Promise<Response> {
  try {
    // `headers` carry the session cookie Set-Cookie; forward them on the redirect.
    const { session, headers } = await cell.shopify.auth.callback({
      rawRequest: request,
    });

    // Persist the online session (per-user access token, expiry, onlineAccessInfo).
    await cell.storeSession(session);

    const host = new URL(request.url).searchParams.get("host") ?? "";
    const home = new URL(cell.appHome, request.url);
    home.searchParams.set("shop", session.shop);
    home.searchParams.set("host", host);
    home.searchParams.set("embedded", "1");

    const response = new Response(null, { status: 302, headers });
    response.headers.set("Location", home.toString());
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(`OAuth callback failed: ${message}`, { status: 400 });
  }
}
