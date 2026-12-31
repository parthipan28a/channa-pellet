import { NextResponse } from "next/server";
import connectToDatabase, { isProductionRuntime } from "@/lib/mongodb";
import { isEmailConfigured } from "@/lib/email";
import { isRazorpayConfigured } from "@/lib/razorpay";
import { isWhatsappPayConfigured } from "@/lib/whatsapp-pay";

export const dynamic = "force-dynamic";

export async function GET() {
  const { isConnected, error } = await connectToDatabase();
  const production = isProductionRuntime();
  // In production the database is mandatory. Locally, the dev-only in-memory
  // store keeps the app usable without MongoDB, so health stays green.
  const ok = isConnected || !production;

  return NextResponse.json(
    {
      ok,
      database: isConnected ? "connected" : production ? "disconnected" : "in-memory (dev)",
      databaseError: isConnected
        ? undefined
        : production
          ? "unavailable"
          : error || "Not connected",
      emailConfigured: isEmailConfigured(),
      paymentsConfigured: isRazorpayConfigured(),
      whatsappPayConfigured: isWhatsappPayConfigured(),
      environment: process.env.VERCEL ? "vercel" : process.env.NODE_ENV || "development",
    },
    { status: ok ? 200 : 503 }
  );
}
