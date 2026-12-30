import { NextRequest, NextResponse } from "next/server";
import {
  addReview,
  getProductBySlugOrId,
  getReviewsForProduct,
  hasPurchasedProduct,
  summarizeReviews,
} from "@/lib/store";
import { requireUserApi } from "@/lib/session";
import { apiError, handleApiError, parseBody } from "@/lib/api";
import { reviewCreateSchema } from "@/lib/validation";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { PRIMARY_PRODUCT_SLUG } from "@/lib/constants";

export const dynamic = "force-dynamic";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const product = (searchParams.get("product") || PRIMARY_PRODUCT_SLUG).trim().toLowerCase();
    if (!SLUG_PATTERN.test(product)) {
      return apiError("Invalid product.", 400);
    }
    const reviews = await getReviewsForProduct(product);
    return NextResponse.json({ reviews, summary: summarizeReviews(reviews) });
  } catch (error) {
    return handleApiError(error, "reviews/list");
  }
}

/**
 * Submit a review. Reviews are always tied to the authenticated user's
 * identity, start unapproved (moderated by an admin), and the verified
 * purchase badge is computed from delivered orders only.
 */
export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = rateLimit(`reviews:create:${ip}`, 10, 60 * 60_000);
    if (!limit.ok) {
      return apiError("Too many review submissions. Please try again later.", 429);
    }

    const user = await requireUserApi(req);
    const body = await parseBody(req, reviewCreateSchema);

    const product = await getProductBySlugOrId(body.product);
    if (!product) return apiError("Product not found.", 404);

    const verifiedPurchase = await hasPurchasedProduct(user.email, {
      _id: String(product._id),
      slug: product.slug,
      name: product.name,
    });

    const review = await addReview({
      product: product.slug,
      userId: user.userId,
      userName: user.name,
      userEmail: user.email,
      rating: body.rating,
      comment: body.comment,
      verifiedPurchase,
      isApproved: false,
    });

    return NextResponse.json(
      {
        success: true,
        review,
        message: "Thanks! Your review was submitted and will appear once approved.",
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "reviews/create");
  }
}
