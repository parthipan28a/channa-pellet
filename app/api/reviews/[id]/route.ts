import { NextRequest, NextResponse } from "next/server";
import { deleteReviewById, updateReviewApproval } from "@/lib/store";
import { requireAdminApi } from "@/lib/session";
import { handleApiError, parseBody } from "@/lib/api";
import { adminReviewUpdateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminApi(req);
    const { id } = await params;
    const body = await parseBody(req, adminReviewUpdateSchema);
    const review = await updateReviewApproval(id, body.isApproved);
    return NextResponse.json({ review });
  } catch (error) {
    return handleApiError(error, "reviews/update");
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminApi(req);
    const { id } = await params;
    await deleteReviewById(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "reviews/delete");
  }
}
