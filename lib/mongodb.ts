import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

interface MongooseCache {
  conn: typeof mongoose | null;
  isConnected: boolean;
  attempted: boolean;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.mongooseCache || {
  conn: null,
  isConnected: false,
  attempted: false,
};

if (!globalThis.mongooseCache) {
  globalThis.mongooseCache = cached;
}

/**
 * Non-blocking MongoDB connection initialization.
 * Starts connection in background so page rendering and navigation never stall on TCP timeouts.
 */
function initBackgroundConnection() {
  if (cached.attempted || !MONGODB_URI) return;
  cached.attempted = true;

  mongoose
    .connect(MONGODB_URI, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 2500,
    })
    .then((m) => {
      cached.conn = m;
      cached.isConnected = true;
      console.log("MongoDB connected successfully");
    })
    .catch((err) => {
      cached.isConnected = false;
      console.warn("MongoDB unavailable on specified URI; using fast in-memory store fallback:", err?.message || err);
    });
}

export async function connectToDatabase(): Promise<{ isConnected: boolean; error?: string }> {
  if (!MONGODB_URI) {
    return { isConnected: false, error: "MONGODB_URI not configured" };
  }

  if (cached.conn && cached.isConnected) {
    return { isConnected: true };
  }

  // Trigger non-blocking background connection attempt
  if (!cached.attempted) {
    initBackgroundConnection();
  }

  return { isConnected: cached.isConnected };
}

export default connectToDatabase;
