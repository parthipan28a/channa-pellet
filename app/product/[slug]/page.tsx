import BackButton from "@/components/BackButton";
import { notFound } from "next/navigation";
import { getProductBySlugOrId, getReviewsForProduct } from "@/lib/store";
import ProductDetailClient from "./ProductDetailClient";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlugOrId(slug);

  if (!product) {
    notFound();
  }

  const reviews = await getReviewsForProduct(product.slug || slug);

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <BackButton />
      </div>
      <ProductDetailClient product={product} initialReviews={reviews} />
    </>
  );
}
