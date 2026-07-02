import mongoose, { Schema } from "mongoose";

// The `app-cells` collection: one document per app cell holding its Partner
// Dashboard credentials. This is the single source of truth the registry reads
// to build each app's Shopify client at request time, instead of baking
// credentials into per-app `shopify.ts` files.
//
// SECURITY: `clientSecret` is a secret. This collection must never be exposed to
// the client, and in production the secret should be encrypted at rest (or held
// in a secret manager) rather than stored in plaintext.
export interface AppCredentialsDoc {
  /** App name — the first URL segment, e.g. `dummy-app-one` (unique). */
  app: string;
  /** Partner Dashboard "Client ID" (also the public App Bridge api key). */
  clientId: string;
  /** Partner Dashboard "Client secret". */
  clientSecret: string;
  /** Comma-separated access scopes, e.g. `read_products,write_orders`. */
  scopes: string;
  /** App host without protocol, e.g. `your-tunnel.trycloudflare.com`. */
  hostName: string;
}

const appCredentialsSchema = new Schema<AppCredentialsDoc>({
  app: { type: String, required: true, unique: true, index: true },
  clientId: { type: String, required: true },
  clientSecret: { type: String, required: true },
  scopes: { type: String, required: true },
  hostName: { type: String, required: true },
});

// Guard against model re-compilation on Next.js hot-reload.
export const AppCredentials =
  (mongoose.models.AppCredentials as mongoose.Model<AppCredentialsDoc>) ??
  mongoose.model<AppCredentialsDoc>(
    "AppCredentials",
    appCredentialsSchema,
    "app-cells",
  );
