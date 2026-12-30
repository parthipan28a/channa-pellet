import { NextRequest, NextResponse } from "next/server";
import { findUserByEmail } from "@/lib/store";
import {
  AUTH_COOKIE_NAME,
  assertJwtSecretConfigured,
  authCookieOptions,
  comparePassword,
  hashPassword,
  signToken,
} from "@/lib/auth";
import { apiError, handleApiError, parseBody } from "@/lib/api";
import { loginSchema } from "@/lib/validation";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

// Used to equalise response timing when the email does not exist, which makes
// account enumeration via timing impractical.
let dummyHashPromise: Promise<string> | null = null;
async function burnPasswordComparison(password: string): Promise<void> {
  if (!dummyHashPromise) {
    dummyHashPromise = hashPassword("invalid-password-placeholder").catch((err) => {
      dummyHashPromise = null;
      throw err;
    });
  }
  const dummyHash = await dummyHashPromise;
  await comparePassword(password, dummyHash);
}

export async function POST(req: NextRequest) {
  try {
    assertJwtSecretConfigured();

    const ip = getClientIp(req);
    const ipLimit = rateLimit(`auth:login:ip:${ip}`, 30, 15 * 60_000);
    if (!ipLimit.ok) {
      return apiError("Too many sign-in attempts. Please try again later.", 429);
    }

    const body = await parseBody(req, loginSchema);

    const accountLimit = rateLimit(`auth:login:account:${body.email}`, 8, 15 * 60_000);
    if (!accountLimit.ok) {
      return apiError("Too many sign-in attempts for this account. Please try again later.", 429);
    }

    const user = await findUserByEmail(body.email);
    if (!user || !user.password) {
      await burnPasswordComparison(body.password);
      return apiError("Invalid email or password.", 401);
    }

    const isMatch = await comparePassword(body.password, user.password);
    if (!isMatch) {
      return apiError("Invalid email or password.", 401);
    }

    const userId = String(user._id);
    const token = signToken({
      userId,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        userId,
        email: user.email,
        name: user.name,
        phone: user.phone || "",
        role: user.role,
      },
    });
    response.cookies.set(AUTH_COOKIE_NAME, token, authCookieOptions());
    return response;
  } catch (error) {
    return handleApiError(error, "auth/login");
  }
}
