export const CHANNA_PELLET_DETAILS = {
  brand: "Channa Spectrum",
  name: "Channa Pellet",
  weight: "250g",
  ingredients: [
    "Fish Meal",
    "Jawla Meal",
    "Squid Meal",
    "Soybean Meal",
    "Groundnut DOC",
    "Rice Flour",
    "Corn Flour",
    "Wheat Products",
    "Fish Oil",
    "Soy Lecithin",
    "Amino Acids",
    "Vitamins & Minerals",
    "Herbal Additives",
  ],
  specifications: [
    { key: "Brand", value: "Channa Spectrum" },
    { key: "Product", value: "Channa Pellet" },
    { key: "Pack Size", value: "250g" },
    { key: "Pellet Size", value: "2mm" },
    { key: "Protein", value: "Minimum 42%" },
    { key: "Fat", value: "Minimum 9%" },
    { key: "Ash", value: "Maximum 8%" },
    { key: "Fibre", value: "Maximum 3%" },
    { key: "Moisture", value: "Maximum 11%" },
  ],
} as const;

export function withChannaPelletDetails<T extends { slug?: string }>(product: T) {
  if (product.slug !== "channa-pellet") return product;

  return {
    ...product,
    ...CHANNA_PELLET_DETAILS,
  };
}
