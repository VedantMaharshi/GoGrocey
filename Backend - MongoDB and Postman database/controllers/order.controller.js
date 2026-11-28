import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import Seller from "../models/seller.model.js";

const ORDER_STATUS_STEPS = [
  "Order Placed",
  "Order Accepted",
  "Order Packing Process",
  "Order Is Packed and Ready",
  "Finishing the Final Order Verification and Completion Process",
  "Verification of Order Is Completed",
  "The Seller Has Handed Over the Order Parcel to the Delivery Person",
  "The Delivery Person Is Out for Delivery",
  "Order Is Completed Successfully",
];
const ORDER_CANCELLED_STATUS = "Order Cancelled";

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
      statusHistory: [{ status: ORDER_STATUS_STEPS[0], updatedAt: new Date() }],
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
      .populate("cancelledBy", "name")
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

export const updateSellerOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status: nextStatus } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid order id" });
    }

    if (![...ORDER_STATUS_STEPS, ORDER_CANCELLED_STATUS].includes(nextStatus)) {
      return res.status(400).json({ success: false, message: "Invalid order status" });
    }

    const order = await Order.findById(id).select("status statusHistory createdAt updatedAt");
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const currentStatus = order.status || ORDER_STATUS_STEPS[0];
    let allowedNextStatuses = [];

    if (
      currentStatus !== ORDER_CANCELLED_STATUS &&
      currentStatus !== ORDER_STATUS_STEPS.at(-1)
    ) {
      allowedNextStatuses = [ORDER_CANCELLED_STATUS];
    }

    if (currentStatus === ORDER_STATUS_STEPS[0]) {
      allowedNextStatuses.push(ORDER_STATUS_STEPS[1]);
    } else if (
      currentStatus !== ORDER_CANCELLED_STATUS &&
      currentStatus !== ORDER_STATUS_STEPS.at(-1)
    ) {
      const currentIndex = ORDER_STATUS_STEPS.indexOf(currentStatus);
      if (currentIndex !== -1) {
        allowedNextStatuses.push(ORDER_STATUS_STEPS[currentIndex + 1]);
      }
    }

    if (!allowedNextStatuses.includes(nextStatus)) {
      return res.status(409).json({
        success: false,
        message: "Order status can only move to the next available step",
      });
    }

    const currentStatusFilter = order.status
      ? { status: currentStatus }
      : { $or: [{ status: { $exists: false } }, { status: null }] };
    const statusUpdatedAt = new Date();
    const statusHistory = (order.statusHistory || []).map(({ status, updatedAt }) => ({
      status,
      updatedAt,
    }));
    const updateFields = { status: nextStatus, statusHistory };

    if (!statusHistory.some((entry) => entry.status === ORDER_STATUS_STEPS[0])) {
      statusHistory.push({
        status: ORDER_STATUS_STEPS[0],
        updatedAt: order.createdAt || statusUpdatedAt,
      });
    }
    if (!statusHistory.some((entry) => entry.status === currentStatus)) {
      statusHistory.push({
        status: currentStatus,
        updatedAt: order.updatedAt || statusUpdatedAt,
      });
    }
    statusHistory.push({ status: nextStatus, updatedAt: statusUpdatedAt });

    if (nextStatus === ORDER_CANCELLED_STATUS) {
      const seller = await Seller.findById(req.seller.id).select("name");
      if (!seller) {
        return res.status(401).json({ success: false, message: "Seller account not found" });
      }
      updateFields.cancelledBy = seller._id;
    }

    const updatedOrder = await Order.findOneAndUpdate(
      { _id: id, ...currentStatusFilter },
      { $set: updateFields },
      { returnDocument: "after", runValidators: true }
    );

    if (!updatedOrder) {
      return res.status(409).json({
        success: false,
        message: "Order status changed already. Refresh and try again.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order status updated",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Failed to update seller order status:", error);
    return res.status(500).json({ success: false, message: "Failed to update order status" });
  }
};