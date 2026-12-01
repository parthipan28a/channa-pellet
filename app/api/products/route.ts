import { NextRequest, NextResponse } from "next/server";
import { getAllProducts, saveOrUpdateProduct } from "@/lib/store";
import { getUserFromRequest } from "@/lib/auth";

export async function GET() {
  try {
    const products = await getAllProducts(false);
    return NextResponse.json({ products });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = getUserFromRequest(req);
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const created = await saveOrUpdateProduct(body);
    return NextResponse.json({ product: created }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
