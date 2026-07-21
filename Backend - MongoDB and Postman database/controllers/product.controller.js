import fs from "fs";
import path from "path";
import Product from "../models/product.model.js";

const resolveStoredImage = (image, baseUrl) => {
  if (!image) return image;
  if (typeof image !== "string") return image;
  if (image.startsWith("http") || image.startsWith("//")) return image;
  if (image.startsWith("/uploads/")) return `${baseUrl}${image}`;

  const uploadPath = path.join(process.cwd(), "uploads", image);
  if (fs.existsSync(uploadPath)) {
    return `${baseUrl}/uploads/${image}`;
  }

  return image;
};

const normalizeUploadedImage = (file) => {
  if (!file) return null;
  if (typeof file === "string") return file;
  if (file.secure_url || file.url) return file.secure_url || file.url;
  if (file.path && /^https?:\/\//i.test(file.path)) return file.path;
  if (file.filename) return file.filename;
  if (file.public_id) return file.public_id;
  return null;
};

export const addProduct = async (req, res) => {
  try {
    console.log("ADD PRODUCT CONTROLLER HIT");
    // Log request body and files for debugging before processing
    console.log("BODY:", req.body);
    console.log("FILES:", req.files);

    const { name, price, offerPrice, description, category } = req.body;
    console.log("FILES DATA:", req.files);
    const image = (req.files || []).map(normalizeUploadedImage).filter(Boolean);

    if (!name || !price || !offerPrice || !description || !category || !image || image.length === 0) {
      return res.status(400).json({
        success: false,
        message: "All fields including images are required",
      });
    }

    // Additional logs right before saving to capture current state
    console.log("BODY before save:", req.body);
    console.log("FILES before save:", req.files);

    const product = new Product({ name, price, offerPrice, description, category, image });
    const savedProduct = await product.save();

    return res.status(201).json({
      success: true,
      product: savedProduct,
      message: "Product added successfully",
    });
  } catch (error) {
    // Print the full error object and stack so the real cause is visible in logs
    console.error("ADD PRODUCT ERROR:", error);
    if (error && error.stack) console.error(error.stack);

    // If this is a Mongoose validation error, include the details
    if (error && error.name === 'ValidationError') {
      const details = Object.values(error.errors).map((e) => e.message).join(', ');
      return res.status(400).json({ success: false, message: `Validation failed: ${details}` });
    }

    // Fall back to returning the error message if available
    return res.status(500).json({ success: false, message: (error && error.message) || 'Server error' });
  }
};

export const getProducts = async (req, res) => {
  try {
    const products = await Product.find({});
    const base = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`;
    const transformed = products.map((p) => {
      const obj = p.toObject ? p.toObject() : p;
      obj.image = (obj.image || []).map((img) => resolveStoredImage(img, base));
      return obj;
    });
    res.status(200).json(transformed);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getProductById = async (req, res) => {
  try {
    const { id } = req.body;
    const product = await Product.findById(id);
    const base = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`;
    const obj = product?.toObject ? product.toObject() : product;
    if (obj && Array.isArray(obj.image)) {
      obj.image = obj.image.map((img) => resolveStoredImage(img, base));
    }
    res.status(200).json({ success: true, product: obj });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const changeStock = async (req, res) => {
  try {
    const { id, inStock } = req.body;
    const product = await Product.findByIdAndUpdate(id, { inStock }, { new: true });
    res.status(200).json({ success: true, product, message: "Stock updated successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};