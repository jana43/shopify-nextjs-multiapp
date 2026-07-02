import "@shopify/shopify-api/adapters/web-api";
import { shopifyApi, ApiVersion, type Shopify } from "@shopify/shopify-api";
import type { AppCredentialsDoc } from "@/db/models/shared/AppCredentials";

/**
 * Build a Shopify API client for an app cell from its stored credentials.
 *
 * Credentials come from the `app-cells` collection (not env / per-app files), so
 * the client is created per request in the registry. The web-api adapter
 * (imported above) lets the library speak the `Request`/`Response` objects that
 * Next.js route handlers use. All cells are embedded apps on the same host.
 */
export function createShopifyClient(creds: AppCredentialsDoc): Shopify {
  return shopifyApi({
    apiKey: creds.clientId,
    apiSecretKey: creds.clientSecret,
    scopes: creds.scopes.split(",").map((s) => s.trim()),
    hostName: creds.hostName.replace(/^https?:\/\//, ""),
    apiVersion: ApiVersion.July26,
    isEmbeddedApp: true,
  });
}
