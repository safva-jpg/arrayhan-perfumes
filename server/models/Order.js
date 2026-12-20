import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    customer: {
  name: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },

  district: { type: String, default: "" },
  state: { type: String, default: "" },
  pincode: { type: String, default: "" },

  area: { type: String, default: "" },
  city: { type: String, default: "" },
  emirate: { type: String, default: "" },
  location: { type: String, default: "" },
},

    items: [
      {
        productId: {
  type: mongoose.Schema.Types.Mixed,
},
        name: String,
        price: Number,
        quantity: Number,
        size: String,
        image: String,
      },
    ],
    currency: {
  type: String,
  default: "INR",
},

    total: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

const Order = mongoose.model("Order", orderSchema);

export default Order;