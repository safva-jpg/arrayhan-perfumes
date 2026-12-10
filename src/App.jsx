import { useState, useEffect, useRef } from "react";
import "./App.css";
import Admin from "./Admin";

const whatsappNumber = "9746779580";

const initialCustomer = {
  name: "",
  phone: "",
  address: "",
  district: "",
  state: "",
  pincode: ""
};
const AED_TO_INR = 25.18;

const getIndiaPrice = (aedPrice) => {
  return Math.round((aedPrice * AED_TO_INR) / 10) * 10;
};
const products = [
  {
    id: 1,
    name: "Joyous Oud Marque EDP",
    category: "Perfume",
    size: "100ml",
    price: 37.20,
    image: "/joyous-oud.jpg.jpeg",
    description: "Joyous Oud Marque Eau de Parfum by Marque."
  },
  {
    id: 2,
    name: "Al Dirgham Limited Edition",
    category: "Perfume",
    size: "100ml",
    price: 75,
    image: "/al-dirgham.jpg.jpeg",
    description: "Al Dirgham Limited Edition Eau de Parfum."
  },
  {
    id: 3,
    name: "Saheb Eau De Parfum",
    category: "Perfume",
    size: "70ml",
    price: 70,
    image: "/saheb.jpg.jpeg",
    description: "ARD AL ZAAFARAN Saheb Eau de Parfum."
  },
  {
    id: 4,
    name: "Al Qubqh",
    category: "Perfume",
    size: "Size not specified",
    price: 60,
    image: "/al-qubqh.jpg.jpeg",
    description: "ARD AL ZAAFARAN Al Qubqh fragrance."
  },
  {
    id: 5,
    name: "Tad Angel Inferno Absolu",
    category: "Perfume",
    size: "100ml",
    price: 50,
    image: "/inferno-absolu.jpg.jpeg",
    description: "Tad Angel Inferno Absolu Eau de Parfum."
  },
  {
    id: 6,
    name: "Ghassan Historic Valley",
    category: "Perfume",
    size: "Size not specified",
    price: 80,
    image: "/historic-valley.jpg.jpeg",
    description: "Sapore Ghassan Historic Valley fragrance."
  },
  {
    id: 7,
    name: "Ghassan The Only One",
    category: "Perfume",
    size: "Size not specified",
    price: 80,
    image: "/the-only-one.jpg.jpeg",
    description: "Sapore Ghassan The Only One fragrance."
  },
  {
    id: 8,
    name: "Tad Angel Intrigue Aquatic",
    category: "Perfume",
    size: "100ml",
    price: 50,
    image: "/intrigue-aquatic.jpg.jpeg",
    description: "Tad Angel Intrigue Aquatic Eau de Parfum."
  },
  {
    id: 9,
    name: "Hajar Eau de Parfum",
    category: "Perfume",
    size: "Size not specified",
    price: 65,
    image: "/hajar.jpg.jpeg",
    description: "Sapore Hajar Eau de Parfum."
  }
];

const filters = [
  "All",
  "Perfume",
  "Oud",
  "Attar",
  "Bakhoor"
];

function App() {
  const API_URL = "https://arrayhan-perfumes.onrender.com";

const [reviews, setReviews] = useState([]);
const [reviewName, setReviewName] = useState("");
const [reviewRating, setReviewRating] = useState(5);
const [reviewComment, setReviewComment] = useState("");
const [reviewMessage, setReviewMessage] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [orderMessage, setOrderMessage] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [trackingOrder, setTrackingOrder] = useState(null);
  const [trackingMessage, setTrackingMessage] = useState("");
  const [showMyOrders, setShowMyOrders] = useState(false);
const [myOrders, setMyOrders] = useState([]);
const [myOrdersPhone, setMyOrdersPhone] = useState("");
  const [scrollToTrack, setScrollToTrack] = useState(false);
  async function fetchMyOrders(phone) {
  try {
    const response = await fetch(
      "https://arrayhan-perfumes.onrender.com/api/my-orders",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ phone }),
      }
    );

    const data = await response.json();

    if (!data.success) {
      alert("Unable to fetch orders");
      return;
    }

    setMyOrders(data.orders);
    setMyOrdersPhone(phone);
    setShowMyOrders(true);
  } catch (error) {
    alert("Failed to load orders. Please try again.");
  }
}

useEffect(() => {
  if (scrollToTrack && !selectedProduct && !showCart) {
    requestAnimationFrame(() => {
      trackSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      setScrollToTrack(false);
    });
  }
}, [scrollToTrack, selectedProduct, showCart]);
useEffect(() => {
  fetchReviews();
}, []);
const trackSectionRef = useRef(null);
  const [customer, setCustomer] = useState(initialCustomer);

const trackOrder = async (orderId) => {
  setTrackingMessage("");
  setTrackingOrder(null);

  if (!orderId.trim()) {
    setTrackingMessage("Please enter your Order ID.");
    return;
  }

  try {
    const response = await fetch(
      `https://arrayhan-perfumes.onrender.com/api/orders/${orderId.trim()}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Order not found");
    }

    setTrackingOrder(data.order);
  } catch (error) {
    setTrackingMessage(error.message || "Order not found. Please check your Order ID.");
  }
};
  const filteredProducts = products.filter((product) => {
    const query = search.toLowerCase();

    const matchesSearch =
  product.name.toLowerCase().includes(query) ||
  product.category.toLowerCase().includes(query);

const matchesCategory =
  category === "All" ||
  product.category === category;

    return matchesSearch && matchesCategory;
  });

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  function openProduct(product) {
    setPlacedOrder(null);
    setSelectedProduct(product);
    setOrderMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function addToCart(product) {
    setCart((previousCart) => {
      const existingItem = previousCart.find(
        (item) => item.id === product.id
      );

      if (existingItem) {
        return previousCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...previousCart,
        { ...product, quantity: 1 }
      ];
    });

    setOrderMessage("Added to cart successfully!");
  }

  function changeQuantity(id, amount) {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function buyNow(product) {
    setPlacedOrder(null);
    setCart([{ ...product, quantity: 1 }]);
    setShowCart(true);
    setCheckout(true);
    setSelectedProduct(null);
    setOrderMessage("");

    setTimeout(() => {
      document.getElementById("checkout-form-section")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 200);
  }

  function openCart() {
    setPlacedOrder(null);
    setSelectedProduct(null);
    setShowCart(true);
    setCheckout(false);
    setOrderMessage("");

    setTimeout(() => {
      document.getElementById("cart")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }

  function updateCustomer(event) {
    const { name, value } = event.target;

    setCustomer((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  async function placeOrder(event) {
    event.preventDefault();
    setOrderMessage("");

    if (!/^\d{10}$/.test(customer.phone)) {
      setOrderMessage("Please enter a valid 10-digit phone number.");
      return;
    }

    if (!/^\d{6}$/.test(customer.pincode)) {
      setOrderMessage("Please enter your 6-digit PIN Code.");
      return;
    }

    if (!cart.length) {
      setOrderMessage("Your cart is empty.");
      return;
    }

    const orderData = {
      customer,
      items: cart.map((item) => ({
        productId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        size: item.size,
        image: item.image
      })),
      total: cartTotal
    };

    try {
      setIsSubmitting(true);

      const response = await fetch(
        "https://arrayhan-perfumes.onrender.com/api/orders",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(orderData)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Order failed");
      }

      if (!data.order || !data.order._id) {
        throw new Error("Order saved, but confirmation details were not received.");
      }

      setPlacedOrder(data.order);
      setCart([]);
      setCheckout(false);
      setOrderMessage("");
      setCustomer(initialCustomer);

      window.scrollTo({ top: 0, behavior: "smooth" });

    } catch (error) {
      console.error("Order Error:", error);

      setOrderMessage(
        error.message || "Unable to place order. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function goHome() {
  setPlacedOrder(null);
  setSelectedProduct(null);
  setShowCart(false);
  setCheckout(false);
  setShowMyOrders(false);
  setTrackingOrder(null);
  setTrackingMessage("");
  setOrderMessage("");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function fetchReviews() {
  try {
    const response = await fetch("https://arrayhan-perfumes.onrender.com/api/reviews");
    const data = await response.json();

    if (data.success) {
      setReviews(data.reviews);
    }
  } catch (error) {
    console.log("Failed to load reviews", error);
  }
}
async function submitReview(e) {
  e.preventDefault();
  setReviewMessage("");

  try {
    const response = await fetch("https://arrayhan-perfumes.onrender.com/api/reviews",  {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        customerName: reviewName,
        rating: reviewRating,
        comment: reviewComment,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to submit review");
    }

    setReviewMessage("Thank you for your review!");
    setReviewName("");
    setReviewRating(5);
    setReviewComment("");
    fetchReviews();
  } catch (error) {
    setReviewMessage(error.message);
  }
}

  function finishShopping() {
    setPlacedOrder(null);
    setSelectedProduct(null);
    setShowCart(false);
    setCheckout(false);
    setOrderMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  if (window.location.pathname === "/admin") {
  return <Admin />;
}

  return (
    <div className="app">
     {showMyOrders ? (
  <div className="my-orders-page">
    <button className="back-button" onClick={goHome}>
      ← Back to Home
    </button>

    <h2>My Orders</h2>

    <div className="my-orders-search">
      <h3>View Your Orders</h3>

      <input
        type="tel"
        placeholder="Enter your phone number"
        value={myOrdersPhone}
        onChange={(e) => setMyOrdersPhone(e.target.value)}
      />

      <button onClick={() => fetchMyOrders(myOrdersPhone)}>
        View My Orders
      </button>
    </div>

    {myOrders.length > 0 && (
      <div className="my-orders-list">
        {myOrders.map((order) => (
          <div className="my-order-card" key={order._id}>
            <h3>Order #{order._id}</h3>
            <p>
              Order Date:{" "}
              {new Date(order.createdAt).toLocaleDateString()}
            </p>
            {order.items?.map((item, index) => (
  <div className="my-order-product" key={index}>
    <img
      src={item.image}
      alt={item.name}
      className="my-order-product-image"
    />

    <div>
      <h4>{item.name}</h4>
      <p>Size: {item.size}</p>
      <p>Quantity: {item.quantity}</p>
      <p>
  Price: AED {Number(item.price).toFixed(2)}
  <br />
  ₹ {getIndiaPrice(Number(item.price)).toLocaleString("en-IN")}
</p>
    </div>
  </div>
))}
            <p>
  Total: AED {Number(order.total).toFixed(2)}
  <br />
  ₹ {getIndiaPrice(Number(order.total)).toLocaleString("en-IN")}
</p>

            <button
              onClick={() => {
                setTrackingOrder(order);
                setTrackingMessage("");
              }}
            >
              Track This Order
            </button>

{trackingOrder?._id === order._id && (
  <div className="tracking-result">
    <h3>Order Tracking</h3>

    <p>
      Current Status: <strong>{order.status}</strong>
    </p>

    {(() => {
      const statusIndex = [
        "pending",
        "confirmed",
        "shipped",
        "delivered"
      ].indexOf(String(order.status || "").toLowerCase());

      return (
        <div
          className="tracking-timeline"
          style={{
            "--progress": `${Math.max(0, statusIndex) / 3 * 100}%`
          }}
        >
          {["Pending", "Confirmed", "Shipped", "Delivered"].map(
            (step, index) => (
              <div
                key={step}
                className={`tracking-step ${
                  index <= statusIndex ? "active" : ""
                }`}
              >
                <span className="tracking-dot">{index + 1}</span>
                <p>{step}</p>
              </div>
            )
          )}
        </div>
      );
    })()}
  </div>
)}

          </div>
        ))}
      </div>
    )}

    </div>
) : (
  <>
      <header className="navbar">
        <button className="brand" onClick={goHome}>
          <img
            src="/arrayhan-logo.png.jpeg"
            alt="Arrayhan Perfumes logo"
          />
          <span className="brand-name">
            ARRAYHAN<small>PERFUMES</small>
          </span>
        </button>

       <nav className="nav-links">
  <a href="#home" onClick={goHome}>Home</a>
  <a href="#collection" onClick={goHome}>Collection</a>
  <a
  href="#my-orders"
  onClick={(e) => {
  e.preventDefault();
  setPlacedOrder(null);
  setSelectedProduct(null);
  setShowCart(false);
  setCheckout(false);
  setOrderMessage("");
  setShowMyOrders(true);
  window.scrollTo({ top: 0, behavior: "smooth" });
}}
>
  My Orders
</a>
  <a href="#about" onClick={goHome}>About</a>
  <a href="#contact" onClick={goHome}>Contact</a>
</nav>

        <button className="cart-button" onClick={openCart}>
          🛍️ Cart <span>{cartCount}</span>
        </button>
      </header>

      <main>
        {!selectedProduct && !showCart && (
          <>
            <section className="hero" id="home">
              <div className="hero-content">
                <p className="eyebrow">
                  THE ART OF FINE FRAGRANCE
                </p>

                <h1>
                  Feel the Luxury.<br />
                  <span>Leave a Lasting Impression.</span>
                </h1>

                <p className="hero-description">
                  Discover Exceptional Fragrances. Explore Our Finest Scents,
                  selected for your special moments.
                </p>

                <a className="gold-button" href="#collection">
                  Explore Collection →
                </a>
              </div>

              <div className="hero-decoration">
                <img
                  className="hero-logo"
                  src="/arrayhan-logo.png.jpeg"
                  alt="Arrayhan Perfumes"
                />
              </div>
            </section>


            <section className="collection section" id="collection">
              <div className="section-heading">
                <p className="eyebrow">FIND YOUR SIGNATURE</p>
                <h2>Our Collection</h2>
                <p>Explore our Exclusive fragrance collection.</p>
              </div>

              <div className="filters">
                <input
                  type="search"
                  placeholder="Search perfumes..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />

                <div className="category-buttons">
                  {filters.map((item) => (
                    <button
                      key={item}
                      className={
                        category === item
                          ? "category active"
                          : "category"
                      }
                      onClick={() => setCategory(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="product-grid">
                {filteredProducts.map((product) => (
                  <article className="product-card" key={product.id}>
                    <button
                      className="product-image-button"
                      onClick={() => openProduct(product)}
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="product-image"
                        loading="lazy"
                      />
                      <span className="product-badge">
                        {product.category}
                      </span>
                    </button>

                    <div className="product-info">
                      <button
                        className="product-title"
                        onClick={() => openProduct(product)}
                      >
                        {product.name}
                      </button>

                      <p className="product-subtitle">
                        {product.size}
                      </p>

                     <div className="product-bottom">
  <p className="product-price">
    AED {product.price.toFixed(2)}
  </p>
  <p className="product-price">
    ₹ {getIndiaPrice(product.price).toLocaleString("en-IN")}
  </p>

                        <button
                          className="details-button"
                          onClick={() => openProduct(product)}
                        >
                          View →
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {filteredProducts.length === 0 && (
                <p className="empty-message">
                  No products found. Try another search or category.
                </p>
              )}
            </section>

            
            <section className="about section" id="about">
              <p className="eyebrow">OUR PHILOSOPHY</p>
              <h2>Fragrance Is Your Signature.</h2>
              <p>
                At Arrayhan Perfumes, discover exceptional fragrances that reflect your style, express your personality, and make every moment unforgettable.
              </p>
            </section>

            <section className="contact section" id="contact">
              <p className="eyebrow">WE ARE HERE TO HELP</p>
              <h2>Have Questions?</h2>
              <p>
                Contact us on WhatsApp for product enquiries.
              </p>

              <a
                className="gold-button"
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
              >
                Chat on WhatsApp
              </a>

              <div className="shop-location">
                <p className="eyebrow">VISIT OUR STORE</p>
                <h3>Arrayhan Perfumes</h3>
                <p>Marhaba Mall, Ras Al Khor, Dubai, UAE</p>

                <a
                  className="gold-button"
                  href="https://maps.app.goo.gl/g9hNsVL92cuTuX5Y9?g_st=aw"
                  target="_blank"
                  rel="noreferrer"
                >
                  📍 Find Our Location
                </a>
              </div>
              <div className="social-links">
  <a
    href="https://www.instagram.com/arrayhan_perfumes/"
    target="_blank"
    rel="noreferrer"
    aria-label="Instagram"
  >
    <span className="social-icon">◎</span>
    Instagram
  </a>

  <a
    href="https://www.facebook.com/share/1a3BVK2EaD/"
    target="_blank"
    rel="noreferrer"
    aria-label="Facebook"
  >
    <span className="social-icon">f</span>
    Facebook
  </a>
</div>
            </section>

            <section className="reviews section" id="reviews">
  <p className="eyebrow">CUSTOMER FEEDBACK</p>
  <h2>Customer Reviews</h2>

  <form onSubmit={submitReview}>
    <input
      type="text"
      placeholder="Your Name"
      value={reviewName}
      onChange={(e) => setReviewName(e.target.value)}
      required
    />

    <select
      value={reviewRating}
      onChange={(e) => setReviewRating(Number(e.target.value))}
    >
      <option value={5}>⭐⭐⭐⭐⭐</option>
      <option value={4}>⭐⭐⭐⭐</option>
      <option value={3}>⭐⭐⭐</option>
      <option value={2}>⭐⭐</option>
      <option value={1}>⭐</option>
    </select>

    <textarea
      placeholder="Write your review..."
      value={reviewComment}
      onChange={(e) => setReviewComment(e.target.value)}
      required
    />

    <button type="submit" className="gold-button">
      Submit Review
    </button>

    <p>{reviewMessage}</p>
  </form>

  <div className="reviews-list">
    {reviews.map((review) => (
      <div className="review-card" key={review._id}>
        <h3>{review.customerName}</h3>
        <p>{"⭐".repeat(review.rating)}</p>
        <p>{review.comment}</p>
      </div>
    ))}
  </div>
</section>

          </>
        )}

        {selectedProduct && (
          <section className="details-page section">
            <button
              className="back-button"
              onClick={() => setSelectedProduct(null)}
            >
              ← Back to Collection
            </button>

            <div className="details-layout">
              <div className="details-image-wrap">
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  className="details-image"
                />
                <span className="details-category">
                  {selectedProduct.category}
                </span>
              </div>

              <div className="details-content">
                <p className="eyebrow">ARRAYHAN PERFUMES</p>
                <h1>{selectedProduct.name}</h1>

                <p className="details-description">
                  {selectedProduct.description}
                </p>

                <div className="fragrance-box">
                  <h3>Product Information</h3>
                  <p>Size: {selectedProduct.size}</p>
                  <p className="sample-note">
                    For more fragrance details, please contact us.
                  </p>
                </div>

                <div className="details-price">
  <div>
    <p>AED {selectedProduct.price.toFixed(2)}</p>
    <p>₹ {getIndiaPrice(selectedProduct.price).toLocaleString("en-IN")}</p>
  </div>
  <span>{selectedProduct.size}</span>
</div>

                <div className="details-actions">
                  <button
                    className="gold-button"
                    onClick={() => addToCart(selectedProduct)}
                  >
                    Add to Cart
                  </button>

                  <button
                    className="buy-button"
                    onClick={() => buyNow(selectedProduct)}
                  >
                    Buy Now →
                  </button>
                </div>

                {orderMessage && (
                  <p className="success-message">
                    {orderMessage}
                  </p>
                )}

                <p className="delivery-note">
                  Delivery availability and charges will be confirmed
                  when ordering.
                </p>
              </div>
            </div>
          </section>
        )}

        {showCart && (
          <section className="cart-section section" id="cart">
            {placedOrder ? (
              <div className="order-confirmation">
                <div className="confirmation-icon">✓</div>

                <p className="eyebrow">ARRAYHAN PERFUMES</p>

                <h2>Thank You for Your Order!</h2>

                <p className="confirmation-text">
                  Your order has been placed successfully.
                  We will contact you regarding delivery and payment.
                </p>

                <button
  className="gold-button"
  onClick={() => {
  setShowCart(false);
  setCheckout(false);
  setPlacedOrder(null);
  setSelectedProduct(null);
  setShowMyOrders(true);
  setTrackingOrder(null);
  setTrackingMessage("");
  window.scrollTo({ top: 0, behavior: "smooth" });
}}
>
  Track My Order →
</button>

                <div className="confirmation-details">
                  <p>
                    Order ID:
                    <strong> {placedOrder._id}</strong>
                  </p>
                  <button
  className="copy-order-button"
  onClick={() => {
    navigator.clipboard.writeText(placedOrder._id);
    alert("Order ID copied successfully!");
  }}
>
  📋 Copy Order ID
</button>

                  <p>
                    Customer:
                    <strong> {placedOrder.customer?.name}</strong>
                  </p>

                  <p>
                    Phone:
                    <strong> {placedOrder.customer?.phone}</strong>
                  </p>

                  <div className="confirmation-products">
                    <h3>Order Summary</h3>

                    {placedOrder.items?.map((item, index) => (
                      <div
                        className="confirmation-item"
                        key={`${item.productId}-${index}`}
                      >
                        <span>
                          {item.name} × {item.quantity}
                        </span>

                       <strong>
  AED {(item.price * item.quantity).toFixed(2)}
  <br />
  ₹ {getIndiaPrice(item.price * item.quantity).toLocaleString("en-IN")}
</strong>
                      </div>
                    ))}
                  </div>

                  <div className="confirmation-total">
                    <span>Total Amount</span>
                   <div className="confirmation-total">
  <span>Total Amount</span>
  <strong>
    AED {Number(placedOrder.total).toFixed(2)}
    <br />
    ₹ {getIndiaPrice(Number(placedOrder.total)).toLocaleString("en-IN")}
  </strong>
</div>
                  </div>
                </div>

                <p className="confirmation-note">
                  Thank you for choosing Arrayhan Perfumes.
                </p>

                <button
                  className="gold-button"
                  onClick={finishShopping}
                >
                  Continue Shopping →
                </button>
              </div>
            ) : (
              <>
                <button
                  className="back-button"
                  onClick={() => {
                    setShowCart(false);
                    setCheckout(false);
                    setOrderMessage("");
                  }}
                >
                  ← Continue Shopping
                </button>

                <div className="section-heading">
                  <p className="eyebrow">YOUR SELECTION</p>
                  <h2>{checkout ? "Checkout" : "Your Cart"}</h2>
                </div>

                {cart.length === 0 ? (
                  <div className="empty-cart">
                    <p>Your cart is empty.</p>

                    <button
                      className="gold-button"
                      onClick={finishShopping}
                    >
                      Explore Collection
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="cart-items">
                      {cart.map((item) => (
                        <div className="cart-item" key={item.id}>
                          <img src={item.image} alt={item.name} />

                          <div className="cart-item-info">
                            <h3>{item.name}</h3>
                            <p>{item.size}</p>

                            <strong>
                              AED {(item.price * item.quantity).toFixed(2)}
                            </strong>
                          </div>

                          <div className="quantity-controls">
                            <button
                              onClick={() => changeQuantity(item.id, -1)}
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>

                            <span>{item.quantity}</span>

                            <button
                              onClick={() => changeQuantity(item.id, 1)}
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="cart-total">
                      <span>Total</span>
                      <strong>AED {cartTotal.toFixed(2)}</strong>
                    </div>

                    {!checkout && (
                      <button
                        className="gold-button checkout-button"
                        onClick={() => {
                          setCheckout(true);
                          setOrderMessage("");
                        }}
                      >
                        Proceed to Checkout →
                      </button>
                    )}

                    {checkout && (
                      <form
                        className="checkout-box"
                        id="checkout-form-section"
                        onSubmit={placeOrder}
                      >
                        <p className="eyebrow">
                          DELIVERY INFORMATION
                        </p>

                        <h2>Customer Details</h2>

                        <label htmlFor="customer-name">
                          Full Name
                        </label>

                        <input
                          id="customer-name"
                          name="name"
                          placeholder="Enter your full name"
                          value={customer.name}
                          onChange={updateCustomer}
                          required
                        />

                        <label htmlFor="customer-phone">
                          Phone Number
                        </label>

                        <input
                          id="customer-phone"
                          type="tel"
                          name="phone"
                          placeholder="Enter 10-digit phone number"
                          value={customer.phone}
                          onChange={updateCustomer}
                          inputMode="numeric"
                          maxLength={10}
                          pattern="[0-9]{10}"
                          required
                        />

                        <label htmlFor="customer-address">
                          Full Address
                        </label>

                        <textarea
                          id="customer-address"
                          name="address"
                          placeholder="House name, street, place and post office"
                          value={customer.address}
                          onChange={updateCustomer}
                          rows={3}
                          required
                        />

                        <div className="form-row">
                          <div>
                            <label htmlFor="customer-district">
                              District
                            </label>

                            <input
                              id="customer-district"
                              name="district"
                              placeholder="Enter district"
                              value={customer.district}
                              onChange={updateCustomer}
                              required
                            />
                          </div>

                          <div>
                            <label htmlFor="customer-state">
                              State
                            </label>

                            <input
                              id="customer-state"
                              name="state"
                              placeholder="Enter state"
                              value={customer.state}
                              onChange={updateCustomer}
                              required
                            />
                          </div>
                        </div>

                        <label htmlFor="customer-pincode">
                          📮 PIN Code (6 digits)
                        </label>

                        <input
                          id="customer-pincode"
                          className="pincode-input"
                          name="pincode"
                          placeholder="Enter your 6-digit PIN Code"
                          value={customer.pincode}
                          onChange={(event) => {
                            const value = event.target.value
                              .replace(/\D/g, "")
                              .slice(0, 6);

                            setCustomer((previous) => ({
                              ...previous,
                              pincode: value
                            }));
                          }}
                          inputMode="numeric"
                          maxLength={6}
                          pattern="[0-9]{6}"
                          required
                        />

                        <p className="pincode-help">
                          Please check your PIN Code before placing
                          your order.
                        </p>

                        <div className="checkout-total">
                          Order Total: AED {cartTotal.toFixed(2)}
                        </div>

                        <button
                          type="submit"
                          className="place-order-button"
                          disabled={isSubmitting}
                        >
                          {isSubmitting
                            ? "Placing Order..."
                            : "Place Order →"}
                        </button>

                        {orderMessage && (
                          <p
                            className="error-message"
                            role="status"
                          >
                            {orderMessage}
                          </p>
                        )}

                        <p className="payment-note">
                          Online payment is not integrated yet.
                          Payment and delivery arrangements will be
                          confirmed after your order is reviewed.
                        </p>
                      </form>
                    )}
                  </>
                )}
              </>
            )}
          </section>
        )}
      </main>

      <footer className="footer">
        <div className="footer-brand">
          <img
            src="/arrayhan-logo.png.jpeg"
            alt="Arrayhan Perfumes Logo"
          />
          ARRAYHAN PERFUMES
        </div>

        <p>Feel the Best.</p>

        <small>
          © {new Date().getFullYear()} Arrayhan Perfumes.
          All rights reserved.
        </small>
      </footer>
      </>
)}
    </div>
  );
}

export default App;