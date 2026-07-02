import type { Session } from "@shopify/shopify-api";
import { connectDb } from "@/db";
import { getShopModel } from "@/db/models/shared/getShopModel";
import { docToSession } from "@/lib/shared/docToSession";
import type { SessionDoc } from "@/lib/shared/sessionToDoc";

/**
 * Load a stored Shopify session for the given app by id from its `<app>-shops`
 * collection, or `undefined` if none. Shared by every cell.
 */
export async function loadSession(
  app: string,
  id: string,
): Promise<Session | undefined> {
  await connectDb();

  const doc = await getShopModel(app).findOne({ id }).lean<SessionDoc>();
  return doc ? docToSession(doc) : undefined;
}
