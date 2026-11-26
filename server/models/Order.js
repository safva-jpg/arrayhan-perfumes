import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {},
  {
    strict: false,
    timestamps: true,
  }
);

const Order = mongoose.model("Order", orderSchema);

export default Order;