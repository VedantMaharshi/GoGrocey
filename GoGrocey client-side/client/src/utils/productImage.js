import { productImages } from "../assets/assets";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

export const resolveProductImage = (image) => {
  if (!image) return "";

  if (typeof image === "object") {
    return image.secure_url || image.url || image.path || "";
  }

  if (typeof image !== "string") return "";

  if (image.startsWith("http://") || image.startsWith("https://") || image.startsWith("//")) {
    return image;
  }

  if (image.startsWith("/uploads/")) {
    return `${BACKEND_URL}${image}`;
  }

  if (image.startsWith("/")) {
    return image;
  }

  return productImages[image] || image;
};

export const resolveProductImageList = (images) => {
  if (!Array.isArray(images)) return [];
  return images.map(resolveProductImage).filter(Boolean);
};