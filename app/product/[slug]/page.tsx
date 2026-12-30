import BackButton from "@/components/BackButton";
import { notFound } from "next/navigation";
import { getProductBySlugOrId, getReviewsForProduct } from "@/lib/store";
import ProductDetailClient from "./ProductDetailClient";
import { withChannaPelletDetails } from "@/lib/product-details";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const storedProduct = await getProductBySlugOrId(slug);

  if (!storedProduct) {
    notFound();
  }

  const product = withChannaPelletDetails(storedProduct);
  const reviews = await getReviewsForProduct(product.slug || slug);

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <BackButton />
      </div>
      <ProductDetailClient
        key={product.slug || slug}
        product={product}
        initialReviews={reviews}
      />
    </>
  );
}
