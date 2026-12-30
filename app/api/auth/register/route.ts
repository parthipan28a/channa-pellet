import { NextRequest, NextResponse } from "next/server";
import { createUserAccount, findUserByEmail } from "@/lib/store";
import {
  AUTH_COOKIE_NAME,
  assertJwtSecretConfigured,
  authCookieOptions,
  hashPassword,
  signToken,
} from "@/lib/auth";
import { apiError, handleApiError, parseBody } from "@/lib/api";
import { registerSchema } from "@/lib/validation";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    assertJwtSecretConfigured();

    const ip = getClientIp(req);
    const limit = rateLimit(`auth:register:${ip}`, 5, 60 * 60_000);
    if (!limit.ok) {
      return apiError("Too many registration attempts. Please try again later.", 429);
    }

    const body = await parseBody(req, registerSchema);

    const existing = await findUserByEmail(body.email);
    if (existing) {
      return apiError("An account with this email already exists.", 409);
    }

    const hashedPassword = await hashPassword(body.password);
    const newUser = await createUserAccount({
      name: body.name,
      email: body.email,
      phone: body.phone || "",
      password: hashedPassword,
      role: "user",
    });

    const token = signToken({
      userId: newUser._id,
      email: newUser.email,
      role: newUser.role,
      name: newUser.name,
    });

    const response = NextResponse.json(
      {
        success: true,
        user: {
          userId: newUser._id,
          email: newUser.email,
          name: newUser.name,
          phone: newUser.phone || "",
          role: newUser.role,
        },
      },
      { status: 201 }
    );
    response.cookies.set(AUTH_COOKIE_NAME, token, authCookieOptions());
    return response;
  } catch (error) {
    return handleApiError(error, "auth/register");
  }
}
