import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import Order from "../models/order.model.js";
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

// Place order COD: /api/order/cod
export const placeOrderCOD = async (req, res) => {
  try {
    const userId = req.user;
    const { items, address } = req.body;
    
    console.log("=== ORDER PLACEMENT DEBUG ===");
    console.log("userId:", userId);
    console.log("items:", JSON.stringify(items, null, 2));
    console.log("address:", address);

    if (!userId) {
      console.log("ERROR: No userId found");
      return res.status(401).json({ message: "User not authenticated", success: false });
    }

    if (!address || !items || items.length === 0) {
      console.log("ERROR: Missing address or items");
      return res
        .status(400)
        .json({ message: "Invalid order details - address and items required", success: false });
    }

    // Calculate amount correctly by fetching all products
    let amount = 0;
    for (const item of items) {
      console.log(`Fetching product: ${item.product}, quantity: ${item.quantity}`);
      if (!mongoose.isValidObjectId(item.product)) {
        console.log(`ERROR: Invalid product id - ${item.product}`);
        return res.status(400).json({ message: `Invalid product id: ${item.product}`, success: false });
      }
      const product = await Product.findById(item.product);
      if (!product) {
        console.log(`ERROR: Product not found - ${item.product}`);
        return res
          .status(404)
          .json({ message: `Product not found: ${item.product}`, success: false });
      }
      console.log(`Found product: ${product.name}, price: ${product.offerPrice}`);
      amount += product.offerPrice * item.quantity;
    }

    console.log("Subtotal:", amount);

    // Add tax charge 2%
    const tax = Math.floor((amount * 2) / 100);
    amount += tax;
    console.log("Tax (2%):", tax);
    console.log("Total Amount:", amount);

    // Create order
    const order = await Order.create({
      userId,
      items,
      address,
      amount,
      paymentType: "COD",
      isPaid: false,
    });

    console.log("Order created successfully:", order._id);
    console.log("=== ORDER PLACEMENT COMPLETE ===");

    res
      .status(201)
      .json({ message: "Order placed successfully", success: true, order });
  } catch (error) {
    console.error("=== ORDER PLACEMENT ERROR ===");
    console.error("Error message:", error?.message);
    console.error("Error stack:", error?.stack);
    console.error("Full error:", error);
    console.error("=========================");
    res.status(500).json({ message: `Internal Server Error: ${error?.message || 'Server error'}`, success: false });
  }
};

// order details for individual user :/api/order/user
export const getUserOrders = async (req, res) => {
  try {
    const userId = req.user;
    const orders = await Order.find({
      userId,
      $or: [{ paymentType: "COD" }, { isPaid: true }],
    })
      .populate("userId", "name email")
      .populate("items.product")
      .populate("address")
      .sort({ createdAt: -1 });

    const base = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`;
    const transformed = orders.map((order) => {
      const obj = order.toObject ? order.toObject() : order;
      if (obj.items && Array.isArray(obj.items)) {
        obj.items = obj.items.map((item) => {
          if (item.product && item.product.image) {
            item.product.image = (item.product.image || []).map((img) => {
              return resolveStoredImage(img, base);
            });
          }
          return item;
        });
      }
      return obj;
    });

    res.status(200).json({ success: true, orders: transformed });
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// get all orders for admin :/api/order/all
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      $or: [{ paymentType: "COD" }, { isPaid: true }],
    })
      .populate("items.product address")
      .sort({ createdAt: -1 });

    const base = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`;
    const transformed = orders.map((order) => {
      const obj = order.toObject ? order.toObject() : order;
      if (obj.items && Array.isArray(obj.items)) {
        obj.items = obj.items.map((item) => {
          if (item.product && item.product.image) {
            item.product.image = (item.product.image || []).map((img) => {
              return resolveStoredImage(img, base);
            });
          }
          return item;
        });
      }
      return obj;
    });

    res.status(200).json({ success: true, orders: transformed });
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" });
  }
};