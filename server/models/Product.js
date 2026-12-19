import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
    },
    size: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    prices: {
  AED: { type: Number, default: 0 },
  INR: { type: Number, default: 0 },
  SAR: { type: Number, default: 0 },
  USD: { type: Number, default: 0 },
  GBP: { type: Number, default: 0 },
  QAR: { type: Number, default: 0 },
  OMR: { type: Number, default: 0 },
  KWD: { type: Number, default: 0 },
},
    image: {
      type: String,
      default: "",
    },
    description: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);

export default Product;