import type { Shopify } from "@shopify/shopify-api";

/** Verified App Bridge session-token payload (shape returned by the library). */
export type SessionTokenPayload = Awaited<
  ReturnType<Shopify["session"]["decodeSessionToken"]>
>;

/**
 * Validate an App Bridge session token with the Shopify API library.
 *
 * `decodeSessionToken` verifies the JWT signature (using the app secret), the
 * expiry, and the audience (`aud === apiKey`) — so no manual `jwt.decode` is
 * needed. Returns the verified payload, or `null` when the token is missing or
 * invalid, letting the caller decide how to bounce the request.
 *
 * Shared across app cells; pass the app-specific `shopify` client so the token
 * is validated against the correct app's credentials.
 */
export async function validateSessionToken(
  shopify: Shopify,
  token: string | undefined,
): Promise<SessionTokenPayload | null> {
  if (!token) return null;

  try {
    return await shopify.session.decodeSessionToken(token);
  } catch {
    return null;
  }
}
