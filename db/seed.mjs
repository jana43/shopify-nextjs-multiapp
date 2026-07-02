// Seed the `app-cells` collection with each app cell's Partner Dashboard
// credentials, read from environment variables. Credentials are the source of
// truth at runtime (the registry reads this collection), but they still enter
// the system as secrets via env — never commit them.
//
// Run:  npm run db:seed         (loads .env.local via Node's --env-file)
//
// Re-running is safe: each app is upserted by name.
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI ?? "";
if (!MONGODB_URI) {
  console.error("MONGODB_URI is not set (add it to .env.local).");
  process.exit(1);
}

// One entry per app cell, sourced from its `<APP>_*` env vars.
const cells = [
  {
    app: "dummy-app-one",
    clientId: process.env.DUMMY_APP_ONE_CLIENT_ID,
    clientSecret: process.env.DUMMY_APP_ONE_CLIENT_SECRET,
    scopes: process.env.DUMMY_APP_ONE_SCOPES ?? "read_products",
    hostName: process.env.DUMMY_APP_ONE_HOST ?? "localhost:3000",
  },
  {
    app: "dummy-app-two",
    clientId: process.env.DUMMY_APP_TWO_CLIENT_ID,
    clientSecret: process.env.DUMMY_APP_TWO_CLIENT_SECRET,
    scopes: process.env.DUMMY_APP_TWO_SCOPES ?? "read_products",
    hostName: process.env.DUMMY_APP_TWO_HOST ?? "localhost:3000",
  },
];

await mongoose.connect(MONGODB_URI);
const collection = mongoose.connection.collection("app-cells");
await collection.createIndex({ app: 1 }, { unique: true });

for (const cell of cells) {
  if (!cell.clientId || !cell.clientSecret) {
    console.warn(`Skipping ${cell.app}: missing clientId/clientSecret in env.`);
    continue;
  }
  await collection.updateOne(
    { app: cell.app },
    { $set: cell },
    { upsert: true },
  );
  console.log(`Seeded ${cell.app}.`);
}

await mongoose.disconnect();
console.log("Done.");
