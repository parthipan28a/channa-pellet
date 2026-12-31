import { NextResponse } from "next/server";
import { getRazorpayConfig } from "@/lib/razorpay";
import { getWhatsappPayConfig } from "@/lib/whatsapp-pay";

export const dynamic = "force-dynamic";

/** Public payment configuration for the checkout UI (key id / UPI ID are publishable). */
export async function GET() {
  const razorpay = getRazorpayConfig();
  const whatsapp = getWhatsappPayConfig();
  return NextResponse.json(
    {
      provider: "razorpay",
      enabled: Boolean(razorpay),
      keyId: razorpay?.keyId || null,
      whatsapp: {
        enabled: Boolean(whatsapp),
        upiId: whatsapp?.upiId || null,
        payeeName: whatsapp?.payeeName || null,
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
