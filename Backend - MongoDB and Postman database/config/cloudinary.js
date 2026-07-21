import { v2 as cloudinary } from "cloudinary";
import crypto from "crypto";

const cleanEnvValue = (value) => {
  if (typeof value !== "string") return value;
  let cleaned = value.trim();
  if ((cleaned.startsWith('"') && cleaned.endsWith('"')) || (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
    cleaned = cleaned.slice(1, -1);
  }
  return cleaned;
};

const signCloudinaryParams = ({ folder, allowed_formats, timestamp }, secret) => {
  const params = `allowed_formats=${allowed_formats}&folder=${folder}&timestamp=${timestamp}`;
  return crypto.createHash("sha1").update(`${params}${secret}`).digest("hex");
};

export const connectCloudinary = () => {
  const CLOUDINARY_CLOUD_NAME = cleanEnvValue(process.env.CLOUDINARY_CLOUD_NAME);
  const CLOUDINARY_API_KEY = cleanEnvValue(process.env.CLOUDINARY_API_KEY);
  const CLOUDINARY_API_SECRET = cleanEnvValue(process.env.CLOUDINARY_API_SECRET || process.env.CLOUDINARY_SECRET_KEY);
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error(
      "Missing Cloudinary environment variables. Ensure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET (or CLOUDINARY_SECRET_KEY) are set."
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signCloudinaryParams(
    { folder: "gogrocey-products", allowed_formats: "jpg,jpeg,png,webp", timestamp },
    CLOUDINARY_API_SECRET
  );

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
  });

  console.log("Cloudinary config loaded:", {
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret_len: CLOUDINARY_API_SECRET.length,
  });
  console.log("Cloudinary signature debug:", {
    timestamp,
    signature,
    api_key: CLOUDINARY_API_KEY,
    signed_params: "allowed_formats=jpg,jpeg,png,webp&folder=gogrocey-products&timestamp=" + timestamp,
  });
};