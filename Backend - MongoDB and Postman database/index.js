import "./config/env.js";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/connectDB.js";

import userRoutes from "./routes/user.routes.js";
import sellerRoutes from "./routes/seller.routes.js";
import productRoutes from "./routes/product.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import orderRoutes from "./routes/order.routes.js";
import addressRoutes from "./routes/address.routes.js";
const app = express();

connectDB();
const allowedOrigins = ["http://localhost:5173"];

app.use(express.json());
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(cookieParser());

// serve uploads directory (public access for product images)
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.get('/',(req,res)=>{
    res.send("Hello World");
})
app.use("/api/user", userRoutes);
app.use("/api/seller", sellerRoutes);
app.use("/api/product", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/order", orderRoutes);
app.use("/api/address", addressRoutes);

// Global error handler to catch any errors passed from middleware/routers
app.use((err, req, res, next) => {
  console.error("UNHANDLED SERVER ERROR:", err);
  if (err && err.stack) console.error(err.stack);
  return res.status(err?.status || 500).json({
    success: false,
    message: err?.message || "Server error",
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=>{
    console.log(`Server is running on port ${PORT}`);
});