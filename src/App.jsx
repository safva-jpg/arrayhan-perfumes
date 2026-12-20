import { useState, useEffect } from "react";
import "./App.css";
import Admin from "./Admin";

const API_URL = "https://arrayhan-perfumes.onrender.com";
const whatsappNumber = "9746779580";

const storeOptions = [
  { country: "UAE", currency: "AED", symbol: "AED" },
  { country: "India", currency: "INR", symbol: "₹" },
];

const getProductPrice = (product, currency) => {
  if (currency === "AED") {
    return Number(product?.prices?.AED ?? product?.price ?? 0);
  }

  return Number(product?.prices?.[currency] ?? 0);
};

const formatPrice = (amount, currency) => {
  const store = storeOptions.find(
    (item) => item.currency === currency
  );

  return `${store?.symbol || currency} ${Number(amount).toLocaleString(
    "en-IN",
    { maximumFractionDigits: 2 }
  )}`;
};
const initialCustomer = {
  name: "",
  phone: "",
  address: "",
  district: "",
  state: "",
  pincode: "",
  area: "",
  city: "",
  emirate: "",
  location: "",
};
const filters = ["All", "Perfume", "Oud", "Attar", "Bakhoor"];

function App() {
  const [products, setProducts] = useState([]);
  const [selectedCurrency, setSelectedCurrency] = useState("INR");
  const [reviews, setReviews] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [wishlist, setWishlist] = useState(
  JSON.parse(localStorage.getItem("arrayhanWishlist") || "[]")
);
const [showWishlist, setShowWishlist] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [checkout, setCheckout] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState(null);

  const [customer, setCustomer] = useState(initialCustomer);
  const [orderMessage, setOrderMessage] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showMyOrders, setShowMyOrders] = useState(false);
  const [myOrders, setMyOrders] = useState([]);
  const [myOrdersPhone, setMyOrdersPhone] = useState("");
  const [trackingOrder, setTrackingOrder] = useState(null);

  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    try {
      const response = await fetch(`${API_URL}/api/products`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error("Failed to load products");
      }

      setProducts(data.products || []);
    } catch (error) {
      console.error("Products Error:", error);
    }
  }

  async function fetchReviews(productId) {
  if (!productId) {
    setReviews([]);
    return;
  }

  try {
    const response = await fetch(
      `${API_URL}/api/reviews?productId=${productId}`
    );

    const data = await response.json();
console.log(
  "Reviews for product:",
  productId,
  data.reviews.map((review) => ({
    name: review.customerName,
    productId: review.productId,
  }))
);
    if (data.success) {
      setReviews(data.reviews || []);
    }
  } catch (error) {
    console.log("Failed to load reviews", error);
  }
}
async function fetchMyOrders(phone) {
  if (selectedCurrency === "AED") {
  if (!/^\d{9}$/.test(phone)) {
    alert("Please enter a valid 9-digit UAE phone number.");
    return;
  }
} else {
  if (!/^\d{10}$/.test(phone)) {
    alert("Please enter a valid 10-digit India phone number.");
    return;
  }
}

    try {
      const response = await fetch(`${API_URL}/api/my-orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
  phone,
  currency: selectedCurrency,
}),
      });

      const data = await response.json();

      if (!data.success) {
        alert("Unable to fetch orders");
        return;
      }

      setMyOrders(data.orders || []);
      setMyOrdersPhone(phone);
    } catch (error) {
      alert("Failed to load orders. Please try again.");
    }
  }

  async function submitReview(event) {
    event.preventDefault();
    setReviewMessage("");

    try {
      const response = await fetch(`${API_URL}/api/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
  customerName: reviewName,
  rating: reviewRating,
  comment: reviewComment,
  productId: selectedProduct._id,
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

      fetchReviews(selectedProduct._id);
    } catch (error) {
      setReviewMessage(error.message);
    }
  }

  const filteredProducts = products.filter((product) => {
    const query = search.toLowerCase();

    const matchesSearch =
      (product.name || "").toLowerCase().includes(query) ||
      (product.category || "").toLowerCase().includes(query);

    const matchesCategory =
      category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  const featuredProducts = products.slice(0, 4);

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
  (total, item) =>
    total + getProductPrice(item, selectedCurrency) * item.quantity,
  0
);
  function goHome() {
    setPlacedOrder(null);
    setSelectedProduct(null);
    setShowCart(false);
    setCheckout(false);
    setShowMyOrders(false);
    setTrackingOrder(null);
    setOrderMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openProduct(product) {
  setPlacedOrder(null);
  setSelectedProduct(product);
  setShowCart(false);
  setShowWishlist(false);
  setShowMyOrders(false);
  setOrderMessage("");
  setReviewMessage("");
  setReviewName("");
  setReviewRating(5);
  setReviewComment("");
console.log("Product:", product.name, "ID:", product._id);
  fetchReviews(product._id);

  window.scrollTo({ top: 0, behavior: "smooth" });
}

  function addToCart(product) {
    const productId = product._id || product.id;

    setCart((previousCart) => {
      const existingItem = previousCart.find(
        (item) => (item._id || item.id) === productId
      );

      if (existingItem) {
        return previousCart.map((item) =>
          (item._id || item.id) === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previousCart, { ...product, quantity: 1 }];
    });

    setOrderMessage("Added to cart successfully!");
  }

  function changeQuantity(id, amount) {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          (item._id || item.id) === id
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
    setShowMyOrders(false);
    setOrderMessage("");

    setTimeout(() => {
      document.getElementById("checkout-form-section")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 200);
  }

  function openCart() {
    setPlacedOrder(null);
    setSelectedProduct(null);
    setShowMyOrders(false);
    setShowCart(true);
    setCheckout(false);
    setOrderMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function openWishlist() {
  setPlacedOrder(null);
  setSelectedProduct(null);
  setShowCart(false);
  setShowMyOrders(false);
  setShowWishlist(true);
  setCheckout(false);
  setOrderMessage("");

  window.scrollTo({ top: 0, behavior: "smooth" });
}
function toggleWishlist(product) {
  const exists = wishlist.some(
    (item) => item._id === product._id
  );

  const updatedWishlist = exists
    ? wishlist.filter((item) => item._id !== product._id)
    : [...wishlist, product];

  setWishlist(updatedWishlist);
  localStorage.setItem(
    "arrayhanWishlist",
    JSON.stringify(updatedWishlist)
  );
}

  function updateCustomer(event) {
    const { name, value } = event.target;

    setCustomer((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function placeOrder(event) {
    event.preventDefault();
    setOrderMessage("");

    if (selectedCurrency === "AED") {
  if (!/^\d{9}$/.test(customer.phone)) {
    setOrderMessage("Please enter a valid 9-digit UAE phone number.");
    return;
  }
} else {
  if (!/^\d{10}$/.test(customer.phone)) {
    setOrderMessage("Please enter a valid 10-digit India phone number.");
    return;
  }

  if (!/^\d{6}$/.test(customer.pincode)) {
    setOrderMessage("Please enter your 6-digit PIN Code.");
    return;
  }
}
    if (!cart.length) {
      setOrderMessage("Your cart is empty.");
      return;
    }

    const orderData = {
  customer,
  currency: selectedCurrency,
  items: cart.map((item) => ({
    productId: item._id || item.id,
    name: item.name,
    price: getProductPrice(item, selectedCurrency),
    quantity: item.quantity,
    size: item.size,
    image: item.image,
  })),
  total: cartTotal,
};
    try {
      setIsSubmitting(true);

      const response = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Order failed");
      }

      if (!data.order || !data.order._id) {
        throw new Error("Order confirmation details were not received.");
      }

      setPlacedOrder(data.order);
      setCart([]);
      setCheckout(false);
      setOrderMessage("");
      setCustomer(initialCustomer);

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      console.error("Order Error:", error);
      setOrderMessage(error.message || "Unable to place order.");
    } finally {
      setIsSubmitting(false);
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

      {!showMyOrders && (
        <div className="announcement-bar">
          <p>DISCOVER THE ART OF FRAGRANCE</p>
        </div>
      )}
      <div className="store-bar">
  <span>SHOP FROM YOUR COUNTRY</span>

  <select
  className="store-select"
  value={selectedCurrency}
  onChange={(e) => {
    const newCurrency = e.target.value;

    setSelectedCurrency(newCurrency);

    setCustomer(initialCustomer);
    setOrderMessage("");
  }}
>
  {storeOptions.map((store) => (
    <option key={store.currency} value={store.currency}>
      {store.country} Store
    </option>
  ))}
</select>
</div>

      {showMyOrders ? (
        <section className="my-orders-page section">
          <button className="back-button" onClick={goHome}>
            ← Back to Home
          </button>

          <div className="section-heading">
            <p className="eyebrow">YOUR ARRAYHAN ACCOUNT</p>
            <h2>My Orders</h2>
            <p>Enter your registered phone number to view your orders.</p>
          </div>

          <div className="my-orders-search">
  <div className="phone-input-wrapper">
    <span>{selectedCurrency === "AED" ? "+971" : "+91"}</span>

    <input
      type="tel"
      placeholder={
        selectedCurrency === "AED"
          ? "Enter 9-digit UAE number"
          : "Enter 10-digit India number"
      }
      value={myOrdersPhone}
      maxLength={selectedCurrency === "AED" ? 9 : 10}
      onChange={(event) =>
        setMyOrdersPhone(
          event.target.value.replace(/\D/g, "").slice(
            0,
            selectedCurrency === "AED" ? 9 : 10
          )
        )
      }
    />
  </div>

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
  {formatPrice(
    Number(item.price) * item.quantity,
    order.currency || "INR"
  )}
</p>
                      </div>
                    </div>
                  ))}

                  <p>
                    <strong>
  Total: {formatPrice(
    Number(order.total),
    order.currency || "INR"
  )}
</strong>
                  </p>

                  <button
                    className="gold-button"
                    onClick={() => setTrackingOrder(order)}
                  >
                    Track This Order
                  </button>

                  {trackingOrder?._id === order._id && (
                    <div className="tracking-result">
                      <h3>Order Tracking</h3>
                      <p>
                        Current Status: <strong>{order.status}</strong>
                      </p>

                      <div className="tracking-timeline">
                        {["Pending", "Confirmed", "Shipped", "Delivered"].map(
                          (step, index) => {
                            const statusIndex = [
                              "pending",
                              "confirmed",
                              "shipped",
                              "delivered",
                            ].indexOf(String(order.status || "").toLowerCase());

                            return (
                              <div
                                key={step}
                                className={`tracking-step ${
                                  index <= statusIndex ? "active" : ""
                                }`}
                              >
                                <span className="tracking-dot">
                                  {index + 1}
                                </span>
                                <p>{step}</p>
                              </div>
                            );
                          }
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {myOrders.length === 0 &&
  myOrdersPhone.length === (selectedCurrency === "AED" ? 9 : 10) && (
            <p className="empty-message">
              No orders found for this phone number.
            </p>
          )}
        </section>
      ) : (
        <>
        
          <header className="navbar">
  <button
    className="menu-toggle"
    onClick={() => setMenuOpen(!menuOpen)}
  >
    ☰
  </button>

  <button className="brand" onClick={goHome}>
    <img src="/arrayhan-logo.png.jpeg" alt="Arrayhan Perfumes" />
    <span className="brand-name">
      ARRAYHAN
      <small>PERFUMES</small>
    </span>
  </button>

  <nav className={`nav-links ${menuOpen ? "active" : ""}`}>
    <a href="#home" onClick={() => {
      setMenuOpen(false);
      goHome();
    }}>Home</a>

    <a href="#collection" onClick={() => {
      setMenuOpen(false);
      goHome();
    }}>Collection</a>

    <a
      href="#my-orders"
      onClick={(event) => {
        event.preventDefault();
        setMenuOpen(false);
        setSelectedProduct(null);
        setShowCart(false);
        setCheckout(false);
        setPlacedOrder(null);
        setShowMyOrders(true);
        setMyOrders([]);
        setTrackingOrder(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
    >
      My Orders
    </a>

    <a href="#about" onClick={() => {
      setMenuOpen(false);
      goHome();
    }}>Our Story</a>

    <a href="#contact" onClick={() => {
      setMenuOpen(false);
      goHome();
    }}>Contact</a>
  </nav>

  <div className="navbar-actions">
    
    <button className="wishlist-button" onClick={() => {
      setMenuOpen(false);
      openWishlist();
    }}>
      ❤️ Wishlist <span>{wishlist.length}</span>
    </button>

    <button className="cart-button" onClick={() => {
      setMenuOpen(false);
      setShowWishlist(false);
      openCart();
    }}>
      🛍️ Cart <span>{cartCount}</span>
    </button>
  </div>
</header>

          <main>
            {showWishlist && (
  <section className="wishlist-section">
    <h2>My Wishlist ❤️</h2>

    {wishlist.length === 0 ? (
      <p>Your wishlist is empty.</p>
    ) : (
      <div className="wishlist-products-grid">
        {wishlist.map((product) => (
          <div className="product-card" key={product._id}>
            <img
  className="wishlist-product-image"
  src={product.image}
  alt={product.name}
/>
<div className="wishlist-product-info">
<h3>{product.name}</h3>
</div>

            <div className="wishlist-product-actions">
  <button
    className="wishlist-view-button"
    onClick={() => openProduct(product)}
  >
    View Product
  </button>

  <button
    className="wishlist-remove-button"
    onClick={() => toggleWishlist(product)}
  >
    Remove ❤️
  </button>
</div>
          </div>
        ))}
      </div>
    )}

    <button
  className="wishlist-continue-button"
  onClick={() => setShowWishlist(false)}
>
  Continue Shopping
</button>
  </section>
)}
            {!selectedProduct && !showCart && !showWishlist &&(
              <>
                {/* HERO BANNER */}

                <section className="oud-rose-slider">
  <div className="oud-rose-slide">
    <img
      src="/oud-rose-banner.jpg.jpeg"
      alt="Arrayhan Oud and Rose Perfume"
    />
  </div>
</section>

                <section className="luxury-hero" id="home">
                  <div className="luxury-hero-content">
                    <p className="eyebrow">
                      THE HOUSE OF ARRAYHAN
                    </p>

                    <h1>
                      A Fragrance
                      <br />
                      <span>Beyond Ordinary.</span>
                    </h1>

                    <p>
                      Discover a world of captivating fragrances.
                      Crafted to express your individuality and leave
                      an unforgettable impression.
                    </p>

                    <a href="#collection" className="gold-button">
                      DISCOVER THE COLLECTION →
                    </a>

                    <div className="hero-caption">
                      <span>EXCLUSIVE FRAGRANCES   </span>
                      <span>TIMELESS ELEGANCE</span>
                    </div>
                  </div>

                  <div className="luxury-hero-image">
  <img
    src="/arrayhan-logo.png.jpeg"
    alt="Arrayhan Perfumes Logo"
    className="hero-logo"
  />
</div>
                </section>

                {/* BRAND PROMISE */}

                <section className="brand-promises">
                  <div>
                    <span>✧</span>
                    <p>EXCLUSIVE FRAGRANCES</p>
                  </div>
                  <div>
                    <span>✧</span>
                    <p>EXQUISITE FRAGRANCE COLLECTION</p>
                  </div>
                  <div>
                    <span>✧</span>
                    <p>MADE TO BE REMEMBERED</p>
                  </div>
                </section>

                {/* FEATURED PRODUCTS */}

                <section className="featured-section section">
                  <div className="section-heading">
                    <p className="eyebrow">HANDPICKED FOR YOU</p>
                    <h2>Most Loved Fragrances</h2>
                    <p>
                      Explore fragrances selected to make every moment special.
                    </p>
                  </div>

                  <div className="product-grid">
                    {featuredProducts.map((product) => (
                      <article className="product-card" key={product._id || product.id}>
                        <button
  className="wishlist-heart"
  onClick={() => toggleWishlist(product)}
>
  {wishlist.some(
    (item) => (item._id || item.id) === (product._id || product.id)
  ) ? "❤️" : "🤍"}
</button>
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

                          <p className="product-subtitle">{product.size}</p>

                          <div className="product-bottom">
  <p className="product-price">
  {formatPrice(
    getProductPrice(product, selectedCurrency),
    selectedCurrency
  )}
</p>
                            <button
                              className="details-button"
                              onClick={() => openProduct(product)}
                            >
                              Discover →
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>


                  <div className="center-button">
                    <a href="#collection" className="gold-button">
                      EXPLORE ALL FRAGRANCES →
                    </a>
                  </div>
                </section>

                
                {/* ALL PRODUCTS */}

                <section className="collection section" id="collection">
                  <div className="section-heading">
                    <p className="eyebrow">DISCOVER YOUR SIGNATURE</p>
                    <h2>Explore Our Collection</h2>
                    <p>
                      Find the perfect fragrance for every mood and occasion.
                    </p>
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
                            category === item ? "category active" : "category"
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
                      <article
                        className="product-card"
                        key={product._id || product.id}
                      >
                        <button
  className="wishlist-heart"
  onClick={() => toggleWishlist(product)}
>
  {wishlist.some(
    (item) => (item._id || item.id) === (product._id || product.id)
  ) ? "❤️" : "🤍"}
</button>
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

                          <p className="product-subtitle">{product.size}</p>

                          <div className="product-bottom">
  <div className="product-prices">
  <p className="product-price">
    {formatPrice(
      getProductPrice(product, selectedCurrency),
      selectedCurrency
    )}
  </p>
</div>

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

                {/* BRAND STORY */}

                <section className="brand-story section" id="about">
                  <div className="brand-story-inner">
                    <p className="eyebrow">OUR PHILOSOPHY</p>
                    <h2>
                      More Than a Fragrance.
                      <br />
                      It's Your Signature.
                    </h2>
                    <p>
                      At Arrayhan Perfumes, we believe every fragrance
                      tells a story. Discover exceptional scents that
                      reflect your personality, celebrate your moments
                      and create memories that last.
                    </p>
                    <span className="story-signature">ARRAYHAN PERFUMES</span>
                  </div>
                </section>


                {/* CONTACT */}

                <section className="contact section" id="contact">
                  <p className="eyebrow">A PERSONAL INVITATION</p>
                  <h2>Experience Arrayhan.</h2>
                  <p>
                    Have questions about our fragrances? We would love
                    to help you find your perfect scent.
                  </p>

                  <a
                    className="gold-button"
                    href={`https://wa.me/${whatsappNumber}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    CHAT WITH US ON WHATSAPP →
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
                      FIND OUR LOCATION →
                    </a>
                  </div>

                  <div className="social-links">
                    <a
                      href="https://www.instagram.com/arrayhan_perfumes/"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span className="social-icon">◎</span>
                      Instagram
                    </a>

                    <a
                      href="https://www.facebook.com/share/1a3BVK2EaD/"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span className="social-icon">f</span>
                      Facebook
                    </a>
                  </div>
                </section>
              </>
            )}

            {/* PRODUCT DETAILS */}

            {selectedProduct && (
              <section className="details-page section">
                <button
  className="back-button"
  onClick={() => {
    setSelectedProduct(null);

    setTimeout(() => {
      document.getElementById("collection")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  }}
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

                    <div className="fragrance-box">
                      <h3>Product Information</h3>
                      <p>Size: {selectedProduct.size}</p>
                      <p className="sample-note">
                        {selectedProduct.description ||
                          "For more fragrance details, please contact us."}
                      </p>
                    </div>

                    <div className="details-price">
  <p>
    {formatPrice(
      getProductPrice(selectedProduct, selectedCurrency),
      selectedCurrency
    )}
  </p>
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
                      <p className="success-message">{orderMessage}</p>
                    )}

                    <p className="delivery-note">
                      Delivery availability and charges will be confirmed
                      when ordering.
                    </p>
                  </div>
                </div>
                <div className="reviews section" id="reviews">
  <p className="eyebrow">CUSTOMER EXPERIENCES</p>
  <h2>Reviews for {selectedProduct.name}</h2>
  <p>{reviews.length} Customer Reviews</p>

  <form onSubmit={submitReview}>
    <input
      type="text"
      placeholder="Your Name"
      value={reviewName}
      onChange={(event) => setReviewName(event.target.value)}
      required
    />

    <select
      value={reviewRating}
      onChange={(event) =>
        setReviewRating(Number(event.target.value))
      }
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
      onChange={(event) => setReviewComment(event.target.value)}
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
</div>
              </section>
            )}

            {/* CART AND CHECKOUT */}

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

                    <div className="confirmation-details">
                      <p>
                        Order ID: <strong>{placedOrder._id}</strong>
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
                        Customer: <strong>{placedOrder.customer?.name}</strong>
                      </p>
                      <p>
                        Phone: <strong>{placedOrder.customer?.phone}</strong>
                      </p>
                      <p>
  Address: <strong>{placedOrder.customer?.address}</strong>
</p>

{placedOrder.currency === "INR" ? (
  <>
    <p>District: <strong>{placedOrder.customer?.district}</strong></p>
    <p>State: <strong>{placedOrder.customer?.state}</strong></p>
    <p>PIN Code: <strong>{placedOrder.customer?.pincode}</strong></p>
  </>
) : (
  <>
    <p>Area: <strong>{placedOrder.customer?.area}</strong></p>
    <p>City: <strong>{placedOrder.customer?.city}</strong></p>
    <p>Emirate: <strong>{placedOrder.customer?.emirate}</strong></p>
  </>
)}

{placedOrder.customer?.location && (
  <p>
    <a
    className="customer-location-link"
      href={placedOrder.customer.location}
      target="_blank"
      rel="noopener noreferrer"
    >
      View Google Maps Location
    </a>
  </p>
)}

                      <div className="confirmation-products">
                        <h3>Order Summary</h3>

                        {placedOrder.items?.map((item, index) => (
                          <div className="confirmation-item" key={index}>
                            <span>
                              {item.name} × {item.quantity}
                            </span>
                            <strong>
  {formatPrice(
    Number(item.price) * item.quantity,
    placedOrder.currency || selectedCurrency
  )}
</strong>
                          </div>
                        ))}
                      </div>

                     <div className="confirmation-total">
  Total: {formatPrice(
    Number(placedOrder.total),
    placedOrder.currency || selectedCurrency
  )}
</div>
                    </div>

                    <button
                      className="gold-button"
                      onClick={() => {
                        setShowCart(false);
                        setCheckout(false);
                        setPlacedOrder(null);
                        setShowMyOrders(true);
                        setMyOrdersPhone(placedOrder.customer?.phone || "");
                        setMyOrders([]);
                        setTrackingOrder(null);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      My Orders →
                    </button>

                    <button
                      className="buy-button"
                      onClick={finishShopping}
                    >
                      Continue Shopping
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
                            <div
                              className="cart-item"
                              key={item._id || item.id}
                            >
                              <img src={item.image} alt={item.name} />

                              <div className="cart-item-info">
                                <h3>{item.name}</h3>
                                <p>{item.size}</p>
                                <strong>
  {formatPrice(
    getProductPrice(item, selectedCurrency),
    selectedCurrency
  )}
</strong>
                              </div>

                              <div className="quantity-controls">
                                <button
                                  onClick={() =>
                                    changeQuantity(item._id || item.id, -1)
                                  }
                                >
                                  −
                                </button>
                                <span>{item.quantity}</span>
                                <button
                                  onClick={() =>
                                    changeQuantity(item._id || item.id, 1)
                                  }
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="cart-total">
  <span>Total</span>
  <strong>{formatPrice(cartTotal, selectedCurrency)}</strong>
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
                            <p className="eyebrow">DELIVERY INFORMATION</p>
                            <h2>Customer Details</h2>

                            <label htmlFor="customer-name">Full Name</label>
                            <input
                              id="customer-name"
                              name="name"
                              placeholder="Enter your full name"
                              value={customer.name}
                              onChange={updateCustomer}
                              required
                            />

                            <label htmlFor="customer-phone">Phone Number</label>

<div className="phone-input-wrapper">
  <span>
    {selectedCurrency === "AED" ? "+971" : "+91"}
  </span>
  <input
    id="customer-phone"
    type="tel"
    name="phone"
    placeholder={
      selectedCurrency === "AED"
        ? "Enter 9-digit UAE number"
        : "Enter 10-digit India number"
    }
    value={customer.phone}
    onChange={(event) => {
      const maxLength = selectedCurrency === "AED" ? 9 : 10;
      const value = event.target.value
        .replace(/\D/g, "")
        .slice(0, maxLength);

      setCustomer((previous) => ({
        ...previous,
        phone: value,
      }));
    }}
    inputMode="numeric"
    maxLength={selectedCurrency === "AED" ? 9 : 10}
    pattern={selectedCurrency === "AED" ? "[0-9]{9}" : "[0-9]{10}"}
    required
  />
</div>

<label htmlFor="customer-address">Full Address</label>
<textarea
  id="customer-address"
  name="address"
  placeholder={
    selectedCurrency === "AED"
      ? "Building / Villa, Flat number and street"
      : "House name, street and post office"
  }
  value={customer.address}
  onChange={updateCustomer}
  rows={3}
  required
/>

{selectedCurrency === "INR" ? (
  <>
    <div className="form-row">
      <div>
        <label htmlFor="customer-district">District</label>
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
        <label htmlFor="customer-state">State</label>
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

    <label htmlFor="customer-pincode">PIN Code</label>
    <input
      id="customer-pincode"
      name="pincode"
      placeholder="Enter 6-digit PIN Code"
      value={customer.pincode}
      onChange={(event) => {
        const value = event.target.value
          .replace(/\D/g, "")
          .slice(0, 6);

        setCustomer((previous) => ({
          ...previous,
          pincode: value,
        }));
      }}
      inputMode="numeric"
      maxLength={6}
      pattern="[0-9]{6}"
      required
    />
  </>
) : (
  <>
    <label htmlFor="customer-area">Area</label>
    <input
      id="customer-area"
      name="area"
      placeholder="Enter area"
      value={customer.area}
      onChange={updateCustomer}
      required
    />

    <label htmlFor="customer-city">City</label>
    <input
      id="customer-city"
      name="city"
      placeholder="Enter city"
      value={customer.city}
      onChange={updateCustomer}
      required
    />

    <label htmlFor="customer-emirate">Emirate</label>
    <select
      id="customer-emirate"
      name="emirate"
      value={customer.emirate}
      onChange={updateCustomer}
      required
    >
      <option value="">Select Emirate</option>
      <option value="Dubai">Dubai</option>
      <option value="Abu Dhabi">Abu Dhabi</option>
      <option value="Sharjah">Sharjah</option>
      <option value="Ajman">Ajman</option>
      <option value="Umm Al Quwain">Umm Al Quwain</option>
      <option value="Ras Al Khaimah">Ras Al Khaimah</option>
      <option value="Fujairah">Fujairah</option>
    </select>
  </>
)}

<label htmlFor="customer-location">
  Google Maps Location Link (Optional)
</label>
<input
  id="customer-location"
  type="url"
  name="location"
  placeholder="Paste your Google Maps location link"
  value={customer.location}
  onChange={updateCustomer}
/>

                            <div className="checkout-total">
  <div>Order Total</div>
  <div>{formatPrice(cartTotal, selectedCurrency)}</div>
</div>

                            <button
                              type="submit"
                              className="place-order-button"
                              disabled={isSubmitting}
                            >
                              {isSubmitting ? "Placing Order..." : "Place Order →"}
                            </button>

                            {orderMessage && (
                              <p className="error-message" role="status">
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