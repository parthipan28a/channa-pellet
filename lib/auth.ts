import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { NextRequest } from "next/server";

const MIN_PRODUCTION_JWT_SECRET_BYTES = 32;

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET must be configured.");
  }

  const isProduction = process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
  if (isProduction && Buffer.byteLength(secret, "utf8") < MIN_PRODUCTION_JWT_SECRET_BYTES) {
    throw new Error("JWT_SECRET must be at least 32 bytes in production.");
  }

  return secret;
}

export function assertJwtSecretConfigured(): void {
  getJwtSecret();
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
  return jwt.sign(payload, getJwtSecret(), { expiresIn: "7d" });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, getJwtSecret()) as TokenPayload;
  } catch {
    return null;
  }
}

export function getUserFromRequest(req: NextRequest): TokenPayload | null {
  // Check Authorization header first
  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    return verifyToken(token);
  }

  // Check auth_token cookie
  const cookie = req.cookies.get("auth_token");
  if (cookie && cookie.value) {
    return verifyToken(cookie.value);
  }

  return null;
}
