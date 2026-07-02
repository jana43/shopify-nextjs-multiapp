import type { Session } from "@shopify/shopify-api";
import { connectDb } from "@/db";
import { getShopModel } from "@/db/models/shared/getShopModel";
import { sessionToDoc } from "@/lib/shared/sessionToDoc";

/**
 * Persist (upsert) a Shopify session into the given app's `<app>-shops`
 * collection, keyed by session id. Shared by every cell — the app name selects
 * the collection.
 */
export async function storeSession(
  app: string,
  session: Session,
): Promise<void> {
  await connectDb();

  const doc = sessionToDoc(session);
  await getShopModel(app).findOneAndUpdate({ id: doc.id }, doc, {
    upsert: true,
  });
}
