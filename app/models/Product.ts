import mongoose, { Schema, Model } from "mongoose";

export interface IProduct {
  id: string;
  name: string;
  category: "Utilities" | "Jewellery" | "Dresses";
  price: number;
  rating: number;
  reviewsCount: number;
  video: string;
  description: string;
  isNew?: boolean;
  isPopular?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const ProductSchema: Schema<IProduct> = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ["Utilities", "Jewellery", "Dresses"],
    },
    price: { type: Number, required: true, min: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0, min: 0 },
    video: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    isNew: { type: Boolean, default: false },
    isPopular: { type: Boolean, default: false },
  },
  { timestamps: true, suppressReservedKeysWarning: true },
);

// Query indexes for catalog filtering, sorting, and latest-arrivals lookups
ProductSchema.index({ category: 1, isNew: -1, createdAt: -1 });
ProductSchema.index({ isNew: -1, createdAt: -1 });
ProductSchema.index({ price: 1 });
ProductSchema.index({ rating: -1 });
ProductSchema.index({ reviewsCount: -1 });

export const ProductModel: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);
