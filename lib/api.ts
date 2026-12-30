import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";

/** Error with an HTTP status that is safe to show to the client. */
export class AppError extends Error {
  readonly status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "AppError";
    this.status = status;
  }
}

export function apiError(message: string, status: number, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...(extra || {}) }, { status });
}

const MAX_BODY_BYTES = 200_000;

/**
 * Parse and validate a JSON request body. Rejects oversized bodies and
 * returns a clean 400 error when validation fails.
 */
export async function parseBody<T>(req: Request, schema: ZodType<T>): Promise<T> {
  const contentLength = Number(req.headers.get("content-length") || 0);
  if (contentLength > MAX_BODY_BYTES) {
    throw new AppError("Request body is too large.", 413);
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    throw new AppError("Invalid JSON body.", 400);
  }

  const result = schema.safeParse(raw);
  if (!result.success) {
    const first = result.error.issues[0];
    throw new AppError(first?.message || "Invalid input.", 400);
  }
  return result.data;
}

interface MongoLikeError {
  code?: number;
  name?: string;
  message?: string;
}

/**
 * Convert any thrown error into a safe JSON response. Unknown errors are logged
 * server-side and returned as a generic 500 so internals never leak.
 */
export function handleApiError(error: unknown, context = "request"): NextResponse {
  if (error instanceof AppError) {
    return apiError(error.message, error.status);
  }

  if (error instanceof ZodError) {
    return apiError(error.issues[0]?.message || "Invalid input.", 400);
  }

  const mongoError = error as MongoLikeError | null;
  if (mongoError?.code === 11000) {
    return apiError("A record with these details already exists.", 409);
  }
  if (mongoError?.name === "ValidationError") {
    return apiError("Some of the submitted details are invalid.", 400);
  }
  if (mongoError?.name === "CastError") {
    return apiError("Invalid identifier.", 400);
  }

  console.error(`[api:${context}]`, error);
  return apiError("Something went wrong. Please try again.", 500);
}
