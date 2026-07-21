import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const sellerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, minlength: 6, select: false },
    phone: { type: String, default: null },
    avatar: { type: String, default: null },
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },

    store: {
      storeName: { type: String, default: null },
      slug: { type: String, lowercase: true },  // ✅ NO unique/sparse here
      description: { type: String },
      logo: { type: String, default: null },
      category: { type: String },
      address: { type: mongoose.Schema.Types.ObjectId, ref: "Address" },
    },

    bankDetails: {
      accountHolderName: { type: String },
      accountNumber: { type: String },
      bankName: { type: String },
      ifscCode: { type: String },
      upiId: { type: String },
    },

    reviews: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        rating: { type: Number, min: 1, max: 5 },
        comment: { type: String },
      },
    ],
    averageRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// ✅ Sparse unique index defined outside schema
sellerSchema.index({ "store.slug": 1 }, { unique: true, sparse: true });

// ✅ Single merged pre-save hook — NO next() parameter, use return promise style
sellerSchema.pre("save", async function () {
  if (this.isModified("store.storeName") && this.store?.storeName) {
    this.store.slug = this.store.storeName
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");
  }
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

sellerSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

sellerSchema.methods.updateRating = function () {
  if (this.reviews.length === 0) {
    this.averageRating = 0;
    this.totalReviews = 0;
  } else {
    const total = this.reviews.reduce((sum, r) => sum + r.rating, 0);
    this.averageRating = parseFloat((total / this.reviews.length).toFixed(1));
    this.totalReviews = this.reviews.length;
  }
};

const Seller = mongoose.model("Seller", sellerSchema);
export default Seller;