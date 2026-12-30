import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { handleApiError } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    return NextResponse.json({ user: user ?? null });
  } catch (error) {
    return handleApiError(error, "auth/me");
  }
}
