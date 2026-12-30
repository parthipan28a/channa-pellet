import { NextRequest, NextResponse } from "next/server";
import { getAllReviewsAdmin } from "@/lib/store";
import { requireAdminApi } from "@/lib/session";
import { handleApiError } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await requireAdminApi(req);
    const reviews = await getAllReviewsAdmin();
    return NextResponse.json({ reviews });
  } catch (error) {
    return handleApiError(error, "admin/reviews");
  }
}
