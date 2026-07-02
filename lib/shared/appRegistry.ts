// lib/shared/appRegistry.ts
//
// Resolves an app name (the first URL segment) to its cell's server-side pieces.
// Credentials live in the `app-cells` collection, so this is now the place that
// reads them and builds the app's Shopify client at request time — there are no
// per-app `shopify.ts` files anymore. The catch-all router, the `[app]/api`
// handlers, and each cell's root component all look apps up here.
//
// Convention-derived paths (`callbackPath`, `appHome`) come from the app name;
// only the secret-bearing credentials come from the database.
import type { Session, Shopify } from "@shopify/shopify-api";
import { connectDb } from "@/db";
import {
  AppCredentials,
  type AppCredentialsDoc,
} from "@/db/models/shared/AppCredentials";
import { createShopifyClient } from "@/lib/shared/createShopifyClient";
import { storeSession as persistSession } from "@/lib/shared/storeSession";

export interface AppCell {
  /** App-specific Shopify API client, built from the stored credentials. */
  shopify: Shopify;
  /** Public client id, rendered into the App Bridge `shopify-api-key` meta tag. */
  clientId: string;
  /** OAuth redirect path registered in the app's TOML. */
  callbackPath: string;
  /** Where the merchant lands after auth completes. */
  appHome: string;
  /** Persists the offline session to this app's `<app>-shops` collection. */
  storeSession: (session: Session) => Promise<void>;
}

/**
 * Resolve a cell by app name, or `null` for an unknown app. Reads the app's
 * credentials from the `app-cells` collection and builds its Shopify client.
 */
export async function getAppCell(app: string): Promise<AppCell | null> {
  await connectDb();

  const creds = await AppCredentials.findOne({ app }).lean<AppCredentialsDoc>();
  if (!creds) return null;

  return {
    shopify: createShopifyClient(creds),
    clientId: creds.clientId,
    callbackPath: `/${app}/api/auth/callback`,
    appHome: `/${app}`,
    storeSession: (session) => persistSession(app, session),
  };
}
