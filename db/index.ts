import mongoose from "mongoose";

// Single shared MongoDB connection for the whole project (the "cells" DB
// server). Each app owns its own model/collection under db/models/<app-name>,
// but they all reuse this one connection.
//
// The connection is cached on globalThis so Next.js hot-reload in dev (and
// serverless invocations) reuse it instead of opening a new connection each time.
const MONGODB_URI = process.env.MONGODB_URI ?? "";

const globalForMongoose = globalThis as unknown as {
  __mongooseConn?: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  };
};

const cached = globalForMongoose.__mongooseConn ?? { conn: null, promise: null };
globalForMongoose.__mongooseConn = cached;

/** Connect to MongoDB (idempotent). Call before any model operation. */
export async function connectDb(): Promise<typeof mongoose> {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI);
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
