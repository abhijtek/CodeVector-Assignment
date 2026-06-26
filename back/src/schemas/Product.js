import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    product_id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    price: {
      type: Number,
      required: true,
    },
    created_at: {
      type: Date,
      required: true,
      index: true,
    },
    updated_at: {
      type: Date,
      required: true,
    },
  },
  { versionKey: false }
);

productSchema.index({ created_at: -1, _id: -1 });
productSchema.index({ category: 1, created_at: -1, _id: -1 });

const Product = mongoose.model("Product", productSchema);

export default Product;
