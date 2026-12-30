import { NextRequest, NextResponse } from "next/server";
import { markNotificationRead } from "@/lib/store";
import { requireAdminApi } from "@/lib/session";
import { apiError, handleApiError } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminApi(req);
    const { id } = await params;
    const found = await markNotificationRead(id);
    if (!found) return apiError("Notification not found.", 404);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "notifications/read");
  }
}
