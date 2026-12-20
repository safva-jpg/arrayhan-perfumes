import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import Order from "./models/Order.js";
import jwt from "jsonwebtoken";
import Review from "./models/Review.js";
import Product from "./models/Product.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Arrayhan Perfumes Server is running!");
});

app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "API is working!"
  });
});

app.post("/api/orders", async (req, res) => {
  try {
    const order = new Order(req.body);
    await order.save();

    res.status(201).json({
      success: true,
      message: "Order saved successfully",
      order,
    });
  } catch (error) {
    console.error("Order Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to save order",
    });
  }
});

app.post("/api/my-orders", async (req, res) => {
  try {
    const phone = req.body.phone?.toString().trim();
    const currency = req.body.currency;

    if (
      !phone ||
      (currency === "AED" && !/^\d{9}$/.test(phone)) ||
      (currency === "INR" && !/^\d{10}$/.test(phone))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid phone number",
      });
    }

    const orders = await Order.find({
      "customer.phone": phone,
      currency: currency,
    })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error("My Orders Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
    });
  }
});

app.get("/api/orders/:orderId", async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.json({
      success: true,
      order: {
        orderId: order._id,
        status: order.status,
        createdAt: order.createdAt,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid Order ID",
    });
  }
});

app.post("/api/admin/login", (req, res) => {
  const { password } = req.body;

  if (password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({
      success: false,
      message: "Invalid password",
    });
  }

  const token = jwt.sign(
    { role: "admin" },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  res.json({
    success: true,
    token,
  });
});

const verifyAdmin = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Access denied",
    });
  }

  try {
    jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid token",
    });
  }
};

app.get("/api/admin/orders", verifyAdmin, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch orders",
    });
  }
});
app.put("/api/admin/orders/:id/status", verifyAdmin, async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ["Pending", "Confirmed", "Shipped", "Delivered"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ message: "Failed to update order status" });
  }
});

// GET ALL PRODUCTS
app.get("/api/products", async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
});

// ADD PRODUCT
app.post("/api/admin/products", verifyAdmin, async (req, res) => {
  try {
    const { name, category, size, price, prices, image, description } = req.body;

    if (!name?.trim() || !category || !size || price === undefined || Number(price) < 0 || price === "") {
      return res.status(400).json({
        success: false,
        message: "Please enter valid product details",
      });
    }

    const product = await Product.create({
      name,
      category,
      size,
      price: Number(price),
      prices,
      image,
      description,
    });

    res.status(201).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Add Product Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to add product",
    });
  }
});

// EDIT PRODUCT
app.put("/api/admin/products/:id", verifyAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update product",
    });
  }
});

// DELETE PRODUCT
app.delete("/api/admin/products/:id", verifyAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete product",
    });
  }
});

app.get("/api/reviews", async (req, res) => {
  try {
    const { productId } = req.query;

    const reviews = await Review.find({ productId }).sort({
      createdAt: -1,
    });

    res.json({ success: true, reviews });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch reviews",
    });
  }
});

app.post("/api/reviews", async (req, res) => {
  try {
    const { customerName, rating, comment, productId } = req.body;

    if (!customerName?.trim() || !comment?.trim() || !productId) {
      return res.status(400).json({
        success: false,
        message: "Name, review and product are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product",
      });
    }

    if (
      !Number.isInteger(Number(rating)) ||
      Number(rating) < 1 ||
      Number(rating) > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select a rating from 1 to 5",
      });
    }

    const review = new Review({
      customerName,
      rating: Number(rating),
      comment,
      productId,
    });

    await review.save();

    res.status(201).json({
      success: true,
      review,
    });
  } catch (error) {
    console.error("Review Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to submit review",
    });
  }
});
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB Connection Error:", error);
  });