import { NextRequest, NextResponse } from "next/server";
import { subscribeNewsletter } from "@/lib/store";
import { apiError, handleApiError, parseBody } from "@/lib/api";
import { newsletterSchema } from "@/lib/validation";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = rateLimit(`newsletter:${ip}`, 5, 60 * 60_000);
    if (!limit.ok) {
      return apiError("Too many subscription attempts. Please try again later.", 429);
    }

    const { email } = await parseBody(req, newsletterSchema);
    await subscribeNewsletter(email);
    return NextResponse.json({
      success: true,
      message: "Subscribed successfully.",
    });
  } catch (error) {
    return handleApiError(error, "newsletter");
  }
}
