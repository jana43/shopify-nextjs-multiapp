import type { Session } from "@shopify/shopify-api";

/** Plain document shape shared by every app cell's session collection. */
export interface SessionDoc {
  id: string;
  shop: string;
  state: string;
  isOnline: boolean;
  scope?: string;
  expires?: Date;
  accessToken?: string;
  refreshToken?: string;
  refreshTokenExpires?: Date;
  onlineAccessInfo?: unknown;
}

/**
 * Serialize a Shopify `Session` into a plain document for MongoDB. Shared across
 * app cells since the session shape is identical; each app writes it to its own
 * collection.
 */
export function sessionToDoc(session: Session): SessionDoc {
  return {
    id: session.id,
    shop: session.shop,
    state: session.state,
    isOnline: session.isOnline,
    scope: session.scope,
    expires: session.expires,
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
    refreshTokenExpires: session.refreshTokenExpires,
    onlineAccessInfo: session.onlineAccessInfo,
  };
}
