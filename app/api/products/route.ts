import { NextRequest, NextResponse } from "next/server";
import { createProduct, getAllProducts } from "@/lib/store";
import { getSessionUser, requireAdminApi } from "@/lib/session";
import { handleApiError, parseBody } from "@/lib/api";
import { productCreateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const wantsAll =
      searchParams.get("all") === "1" || searchParams.get("includeInactive") === "true";

    let includeInactive = false;
    if (wantsAll) {
      const user = await getSessionUser(req);
      includeInactive = user?.role === "admin";
    }

    const products = await getAllProducts(includeInactive);
    return NextResponse.json({ products });
  } catch (error) {
    return handleApiError(error, "products/list");
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdminApi(req);
    const body = await parseBody(req, productCreateSchema);
    const created = await createProduct(body);
    return NextResponse.json({ product: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "products/create");
  }
}
