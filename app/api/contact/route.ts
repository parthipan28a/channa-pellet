import { NextRequest, NextResponse } from "next/server";
import { sendContactEmail } from "@/lib/email";
import { apiError, handleApiError, parseBody } from "@/lib/api";
import { contactSchema } from "@/lib/validation";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { STORE } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = rateLimit(`contact:${ip}`, 5, 60 * 60_000);
    if (!limit.ok) {
      return apiError("Too many messages sent. Please try again later.", 429);
    }

    const body = await parseBody(req, contactSchema);
    const result = await sendContactEmail(body);

    if (result.status === "skipped_unconfigured") {
      return apiError(
        `The contact form is temporarily unavailable. Please email us directly at ${STORE.supportEmail}.`,
        503
      );
    }
    if (result.status === "failed") {
      return apiError(
        "We could not send your message right now. Please try again in a moment.",
        502
      );
    }

    return NextResponse.json({
      success: true,
      message: "Thanks! Your message has been sent. We usually reply within 24 hours.",
    });
  } catch (error) {
    return handleApiError(error, "contact");
  }
}
