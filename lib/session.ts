import "server-only";

import type { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { AUTH_COOKIE_NAME, verifyToken } from "./auth";
import { AppError } from "./api";
import { getUserById } from "./store";
import type { UserRole } from "./types";

export interface SessionUser {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
}

/**
 * Resolve a token into a live user by reading the database. Roles are never
 * trusted from the JWT alone, so demotions and deleted accounts take effect
 * immediately instead of staying valid for the token lifetime.
 */
async function resolveSessionUser(token: string | null | undefined): Promise<SessionUser | null> {
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;

  const user = await getUserById(payload.userId);
  if (!user) return null;

  return {
    userId: String(user._id),
    email: user.email,
    name: user.name,
    role: user.role,
    phone: user.phone || "",
  };
}

function extractTokenFromRequest(req: NextRequest): string | null {
  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  return req.cookies.get(AUTH_COOKIE_NAME)?.value || null;
}

/** Session for API route handlers (cookie or Bearer token, verified against DB). */
export async function getSessionUser(req: NextRequest): Promise<SessionUser | null> {
  return resolveSessionUser(extractTokenFromRequest(req));
}

/** Session for Server Components (cookie only, verified against DB). */
export async function getServerSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  return resolveSessionUser(cookieStore.get(AUTH_COOKIE_NAME)?.value);
}

export async function requireUserApi(req: NextRequest): Promise<SessionUser> {
  const user = await getSessionUser(req);
  if (!user) throw new AppError("Authentication required.", 401);
  return user;
}

export async function requireAdminApi(req: NextRequest): Promise<SessionUser> {
  const user = await getSessionUser(req);
  if (!user) throw new AppError("Authentication required.", 401);
  if (user.role !== "admin") throw new AppError("Admin authorization required.", 403);
  return user;
}
