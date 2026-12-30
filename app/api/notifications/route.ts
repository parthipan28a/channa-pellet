import { NextRequest, NextResponse } from "next/server";
import { getNotifications, markNotificationRead } from "@/lib/store";
import { requireAdminApi } from "@/lib/session";
import { handleApiError } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await requireAdminApi(req);
    const notifications = await getNotifications();
    const unreadCount = notifications.filter((n: any) => !n.isRead).length;
    return NextResponse.json({ notifications, unreadCount });
  } catch (error) {
    return handleApiError(error, "notifications/list");
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdminApi(req);
    await markNotificationRead("all");
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "notifications/read-all");
  }
}
