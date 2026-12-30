import { NextResponse } from "next/server";
import { getRazorpayConfig } from "@/lib/razorpay";

export const dynamic = "force-dynamic";

/** Public payment configuration for the checkout UI (key id is publishable). */
export async function GET() {
  const config = getRazorpayConfig();
  return NextResponse.json(
    {
      provider: "razorpay",
      enabled: Boolean(config),
      keyId: config?.keyId || null,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
