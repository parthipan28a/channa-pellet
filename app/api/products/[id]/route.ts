import { NextRequest, NextResponse } from "next/server";
import {
  deleteProductById,
  getProductBySlugOrId,
  updateProductById,
} from "@/lib/store";
import { getSessionUser, requireAdminApi } from "@/lib/session";
import { apiError, handleApiError, parseBody } from "@/lib/api";
import { productUpdateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    let includeInactive = false;

    if (searchParams.get("all") === "1") {
      const user = await getSessionUser(req);
      includeInactive = user?.role === "admin";
    }

    const product = await getProductBySlugOrId(id, { includeInactive });
    if (!product) return apiError("Product not found.", 404);
    return NextResponse.json({ product });
  } catch (error) {
    return handleApiError(error, "products/get");
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminApi(req);
    const { id } = await params;
    const existing = await getProductBySlugOrId(id, { includeInactive: true });
    if (!existing) return apiError("Product not found.", 404);

    const body = await parseBody(req, productUpdateSchema);
    const updated = await updateProductById(String(existing._id), body);
    return NextResponse.json({ product: updated });
  } catch (error) {
    return handleApiError(error, "products/update");
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminApi(req);
    const { id } = await params;
    await deleteProductById(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "products/delete");
  }
}
