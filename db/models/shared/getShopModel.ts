import mongoose, { Schema } from "mongoose";
import type { SessionDoc } from "@/lib/shared/sessionToDoc";

// Every app cell stores its shop sessions (offline access token, scope, …) in
// its own prefixed collection: `dummy-app-one-shops`, `dummy-app-two-shops`, …
// The shape is identical across apps, so one schema is bound to a per-app
// collection on demand and cached under a per-app model name.
const shopSchema = new Schema<SessionDoc>({
  id: { type: String, required: true, unique: true, index: true },
  shop: { type: String, required: true, index: true },
  state: { type: String, required: true },
  isOnline: { type: Boolean, required: true, default: false },
  scope: String,
  expires: Date,
  accessToken: String,
  refreshToken: String,
  refreshTokenExpires: Date,
  onlineAccessInfo: Schema.Types.Mixed,
});

/**
 * Resolve the Mongoose model for an app cell's `<app>-shops` collection, keyed
 * and cached by app name. Guards against model re-compilation on hot-reload.
 */
export function getShopModel(app: string): mongoose.Model<SessionDoc> {
  const modelName = `${app}-shops`;
  return (
    (mongoose.models[modelName] as mongoose.Model<SessionDoc>) ??
    mongoose.model<SessionDoc>(modelName, shopSchema, modelName)
  );
}
