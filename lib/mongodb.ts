import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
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

export async function connectToDatabase(): Promise<{ isConnected: boolean; error?: string }> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    return { isConnected: false, error: "MONGODB_URI is not configured" };
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return { isConnected: true };
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 5000,
      maxPoolSize: 10,
    });
  }

  try {
    cached.conn = await cached.promise;
    return { isConnected: true };
  } catch (err: any) {
    cached.promise = null;
    cached.conn = null;
    const message = err?.message || "MongoDB connection failed";
    console.error("[MongoDB] Connection error:", message);
    return { isConnected: false, error: message };
  }
}

export default connectToDatabase;
