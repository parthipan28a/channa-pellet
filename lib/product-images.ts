export const CHANNA_PELLET_POSTER_IMAGE = "/images/channa-pellet-poster.jpeg";
export const CHANNA_PELLET_PRODUCT_IMAGE = "/images/channa-pellet-pouch.png";

const LEGACY_CHANNA_PELLET_IMAGES = new Set([
  "/images/channa-pellet-100g.svg",
  "/images/channa-pellet-side.svg",
  "/images/channa-pellet-pellets.svg",
]);

export function getProductImageSrc(image?: string | null): string {
  if (
    !image ||
    image === CHANNA_PELLET_POSTER_IMAGE ||
    LEGACY_CHANNA_PELLET_IMAGES.has(image)
  ) {
    return CHANNA_PELLET_PRODUCT_IMAGE;
  }
  return image;
}

export function getProductImageFit(image?: string | null): "object-cover" | "object-contain" {
  return !image ||
    image === CHANNA_PELLET_POSTER_IMAGE ||
    LEGACY_CHANNA_PELLET_IMAGES.has(image)
    ? "object-cover"
    : "object-contain";
}
