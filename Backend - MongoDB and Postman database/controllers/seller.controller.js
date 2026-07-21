import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import Seller from "../models/seller.model.js";

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "Strict",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

// POST /api/seller/register
export const sellerRegister = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existing = await Seller.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Email already registered", success: false });

    // ✅ No store: {} here
    const seller = await Seller.create({ name, email, password });

    const token = generateToken(seller._id);
    res.cookie("sellerToken", token, cookieOptions);

    // ✅ Don't send password back
    const { password: _, ...sellerData } = seller.toObject();
    return res.status(201).json({ message: "Registered successfully", success: true, seller: sellerData });
  } catch (error) {
    console.error("Error in sellerRegister:", error);
    if (error && error.stack) console.error(error.stack);
    res.status(500).json({ message: error.message || "Internal server error" });
  }
};

// POST /api/seller/login
export const sellerLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const seller = await Seller.findOne({ email }).select("+password");
    if (!seller || !(await seller.matchPassword(password)))
      return res.status(400).json({ message: "Invalid credentials", success: false });

    const token = generateToken(seller._id);
    res.cookie("sellerToken", token, cookieOptions);
    return res.status(200).json({ message: "Login successful", success: true, seller });
  } catch (error) {
    console.error("Error in sellerLogin:", error);
    if (error && error.stack) console.error(error.stack);
    res.status(500).json({ message: error.message || "Internal server error" });
  }
};

// POST /api/seller/logout
export const sellerLogout = async (req, res) => {
  try {
    res.clearCookie("sellerToken", cookieOptions);
    return res.status(200).json({ message: "Logged out successfully", success: true });
  } catch (error) {
    console.error("Error in sellerLogout:", error);
    if (error && error.stack) console.error(error.stack);
    res.status(500).json({ message: error.message || "Internal server error" });
  }
};

// GET /api/seller/is-auth
export const checkAuth = async (req, res) => {
  try {
    const seller = await Seller.findById(req.seller.id);
    return res.status(200).json({ success: true, seller });
  } catch (error) {
    console.error("Error in checkAuth:", error);
    if (error && error.stack) console.error(error.stack);
    res.status(500).json({ message: error.message || "Internal server error" });
  }
};