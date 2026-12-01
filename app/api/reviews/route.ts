import { NextRequest, NextResponse } from "next/server";
import { getReviewsForProduct, addReview } from "@/lib/store";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const product = searchParams.get("product") || "channa-pellet";
    const reviews = await getReviewsForProduct(product);
    return NextResponse.json({ reviews });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.userName || !body.rating || !body.comment) {
      return NextResponse.json({ error: "Missing required review fields" }, { status: 400 });
    }
    const created = await addReview({
      product: body.product || "channa-pellet",
      userName: body.userName,
      userEmail: body.userEmail || "",
      rating: Number(body.rating),
      comment: body.comment,
      verifiedPurchase: true,
      isApproved: true,
    });
    return NextResponse.json({ review: created }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
