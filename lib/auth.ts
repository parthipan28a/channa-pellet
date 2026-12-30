import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const AUTH_COOKIE_NAME = "auth_token";
export const AUTH_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

const MIN_PRODUCTION_JWT_SECRET_BYTES = 32;
const JWT_ALGORITHM = "HS256" as const;

function isProductionRuntime(): boolean {
  return process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
}

export function assertJwtSecretConfigured(): void {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET must be configured.");
  }

  if (isProductionRuntime() && Buffer.byteLength(secret, "utf8") < MIN_PRODUCTION_JWT_SECRET_BYTES) {
    throw new Error("JWT_SECRET must be at least 32 bytes in production.");
  }
}

function getJwtSecret(): string {
  assertJwtSecretConfigured();
  return process.env.JWT_SECRET as string;
}

export interface TokenPayload {
  userId: string;
  email: string;
  role: "user" | "admin";
  name: string;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function comparePassword(password: string, hashed: string): Promise<boolean> {
  return bcrypt.compare(password, hashed);
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, getJwtSecret(), {
    algorithm: JWT_ALGORITHM,
    expiresIn: AUTH_COOKIE_MAX_AGE_SECONDS,
  });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret(), { algorithms: [JWT_ALGORITHM] });
    if (typeof decoded === "string" || !decoded || typeof decoded !== "object") return null;
    const { userId, email, role, name } = decoded as Partial<TokenPayload>;
    if (!userId || !email || (role !== "user" && role !== "admin") || !name) return null;
    return { userId, email, role, name };
  } catch {
    return null;
  }
}

export function authCookieOptions() {
  return {
    httpOnly: true,
    secure: isProductionRuntime(),
    sameSite: "lax" as const,
    maxAge: AUTH_COOKIE_MAX_AGE_SECONDS,
    path: "/",
  };
}

export function clearAuthCookieOptions() {
  return {
    httpOnly: true,
    secure: isProductionRuntime(),
    sameSite: "lax" as const,
    expires: new Date(0),
    maxAge: 0,
    path: "/",
  };
}
