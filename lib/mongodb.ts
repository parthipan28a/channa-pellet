import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.mongooseCache || {
  conn: null,
  promise: null,
};

if (!globalThis.mongooseCache) {
  globalThis.mongooseCache = cached;
}

export function isProductionRuntime(): boolean {
  return process.env.VERCEL === "1" || process.env.NODE_ENV === "production";
}

/**
 * Connect to MongoDB with a cached connection.
 *
 * Important: a settled connect promise is never reused. If MongoDB has
 * disconnected (readyState !== 1), stale handles are dropped and a fresh
 * connection is opened instead of falsely reporting "connected".
 */
export async function connectToDatabase(): Promise<{ isConnected: boolean; error?: string }> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    return { isConnected: false, error: "MONGODB_URI is not configured" };
  }

  const state = mongoose.connection.readyState;

  if (state === 1 && cached.conn) {
    return { isConnected: true };
  }

  // A connection attempt is already in flight — wait for it instead of starting another.
  if (state === 2 && cached.promise) {
    const inFlight = cached.promise;
    try {
      cached.conn = await inFlight;
      return { isConnected: true };
    } catch (err: unknown) {
      if (cached.promise === inFlight) cached.promise = null;
      cached.conn = null;
      const message = err instanceof Error ? err.message : "MongoDB connection failed";
      console.error("[MongoDB] Connection error:", message);
      return { isConnected: false, error: message };
    }
  }

  // Disconnected / disconnecting / stale cache → reset and reconnect.
  cached.conn = null;
  cached.promise = null;

  const promise = mongoose.connect(uri, {
    bufferCommands: false,
    serverSelectionTimeoutMS: 5000,
    maxPoolSize: 10,
  });
  cached.promise = promise;

  try {
    cached.conn = await promise;
    // The connection is live now; future calls use the readyState fast path.
    if (cached.promise === promise) cached.promise = null;
    return { isConnected: true };
  } catch (err: unknown) {
    if (cached.promise === promise) cached.promise = null;
    cached.conn = null;
    const message = err instanceof Error ? err.message : "MongoDB connection failed";
    console.error("[MongoDB] Connection error:", message);
    return { isConnected: false, error: message };
  }
}

export default connectToDatabase;
