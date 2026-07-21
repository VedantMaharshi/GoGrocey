import mongoose, { mongo } from "mongoose";

export const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error("MONGO_URI is not defined. Make sure Backend/.env contains MONGO_URI.");
    }
    await mongoose.connect(mongoUri);
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    if (error && error.stack) console.error(error.stack);
    process.exit(1);
  }
};
