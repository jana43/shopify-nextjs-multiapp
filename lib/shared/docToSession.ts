import { Session } from "@shopify/shopify-api";
import type { SessionDoc } from "./sessionToDoc";

// `SessionParams` isn't re-exported at the package root, so derive it from the
// Session constructor to keep the mapping fully typed.
type SessionParams = ConstructorParameters<typeof Session>[0];

/**
 * Rebuild a Shopify `Session` from a stored MongoDB document. Shared across app
 * cells; each app loads a document from its own collection and hands it here.
 */
export function docToSession(doc: SessionDoc): Session {
  const params: SessionParams = {
    id: doc.id,
    shop: doc.shop,
    state: doc.state,
    isOnline: doc.isOnline,
    scope: doc.scope ?? undefined,
    expires: doc.expires ?? undefined,
    accessToken: doc.accessToken ?? undefined,
    refreshToken: doc.refreshToken ?? undefined,
    refreshTokenExpires: doc.refreshTokenExpires ?? undefined,
    onlineAccessInfo:
      (doc.onlineAccessInfo as SessionParams["onlineAccessInfo"]) ?? undefined,
  };

  return new Session(params);
}
