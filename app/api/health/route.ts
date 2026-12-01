import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET() {
  const { isConnected, error } = await connectToDatabase();
  const emailConfigured = Boolean(
    process.env.RESEND_API_KEY &&
      (process.env.ADMIN_NOTIFICATION_EMAIL || process.env.ADMIN_EMAIL)
  );

  return NextResponse.json(
    {
      ok: isConnected,
      database: isConnected ? "connected" : "disconnected",
      databaseError: isConnected ? undefined : error || "Not connected",
      emailConfigured,
      environment: process.env.VERCEL ? "vercel" : process.env.NODE_ENV || "development",
    },
    { status: isConnected ? 200 : 503 }
  );
}
