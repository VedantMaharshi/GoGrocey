import { dummyProducts } from "../assets/assets";

const buildProductSignature = (product) => {
  return [product?.name, product?.category]
    .flatMap((value) => (Array.isArray(value) ? value : [value]))
    .filter((value) => value !== null && value !== undefined)
    .map((value) => String(value).trim().toLowerCase())
    .join("|");
};

const demoProductDescriptionMap = new Map(
  dummyProducts
    .filter((product) => Array.isArray(product?.description) && product.description.length > 0)
    .map((product) => [buildProductSignature(product), product.description])
);

export const resolveProductDescription = (product) => {
  if (Array.isArray(product?.description) && product.description.length > 0) {
    return product.description;
  }

  if (typeof product?.description === "string" && product.description.trim()) {
    return product.description;
  }

  return demoProductDescriptionMap.get(buildProductSignature(product)) || [];
};
