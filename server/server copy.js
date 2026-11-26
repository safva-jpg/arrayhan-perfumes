import { useState } from "react";
import "./App.css";

const whatsappNumber = "9746779580";

const products = [
  {
    id: 1,
    name: "Joyous Oud Marque EDP",
    category: "Perfume",
    audience: "Unisex",
    size: "100ml",
    price: 37.20,
    image: "/joyous-oud.jpg.jpeg",
    description: "Joyous Oud Marque Eau de Parfum by Marque."
  },
  {
    id: 2,
    name: "Al Dirgham Limited Edition",
    category: "Perfume",
    audience: "Men",
    size: "100ml",
    price: 75,
    image: "/al-dirgham.jpg.jpeg",
    description: "Al Dirgham Limited Edition Eau de Parfum."
  },
  {
    id: 3,
    name: "Saheb Eau De Parfum",
    category: "Perfume",
    audience: "Unisex",
    size: "70ml",
    price: 70,
    image: "/saheb.jpg.jpeg",
    description: "ARD AL ZAAFARAN Saheb Eau de Parfum."
  },
  {
    id: 4,
    name: "Al Qubqh",
    category: "Perfume",
    audience: "Unisex",
    size: "Size not specified",
    price: 60,
    image: "/al-qubqh.jpg.jpeg",
    description: "ARD AL ZAAFARAN Al Qubqh fragrance."
  },
  {
    id: 5,
    name: "Tad Angel Inferno Absolu",
    category: "Perfume",
    audience: "Unisex",
    size: "100ml",
    price: 50,
    image: "/inferno-absolu.jpg.jpeg",
    description: "Tad Angel Inferno Absolu Eau de Parfum."
  },
  {
    id: 6,
    name: "Ghassan Historic Valley",
    category: "Perfume",
    audience: "Unisex",
    size: "Size not specified",
    price: 80,
    image: "/historic-valley.jpg.jpeg",
    description: "Sapore Ghassan Historic Valley fragrance."
  },
  {
    id: 7,
    name: "Ghassan The Only One",
    category: "Perfume",
    audience: "Unisex",
    size: "Size not specified",
    price: 80,
    image: "/the-only-one.jpg.jpeg",
    description: "Sapore Ghassan The Only One fragrance."
  },
  {
    id: 8,
    name: "Tad Angel Intrigue Aquatic",
    category: "Perfume",
    audience: "Unisex",
    size: "100ml",
    price: 50,
    image: "/intrigue-aquatic.jpg.jpeg",
    description: "Tad Angel Intrigue Aquatic Eau de Parfum."
  },
  {
    id: 9,
    name: "Hajar Eau de Parfum",
    category: "Perfume",
    audience: "Unisex",
    size: "Size not specified",
    price: 65,
    image: "/hajar.jpg.jpeg",
    description: "Sapore Hajar Eau de Parfum."
  }
];

const filters = ["All", "Perfume", "Men", "Women", "Unisex","Oud","Attar"];

function App() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [orderMessage, setOrderMessage] = useState("");

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
    district: "",
    state: "",
    pincode: ""
  });

  const filteredProducts = products.filter((product) => {
    const query = search.toLowerCase();

    const matchesSearch =
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query) ||
      product.audience.toLowerCase().includes(query);

    const matchesCategory =
      category === "All" ||
      product.category === category ||
      product.audience === category;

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

  function placeOrder(event) {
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

    const itemsText = cart.map(
      (item) =>
        `${item.name} (${item.size}) x ${item.quantity} = AED ${(item.price * item.quantity).toFixed(2)}`
    ).join("\n");

    const message = `
Hello Arrayhan Perfumes! I would like to place an order.

CUSTOMER DETAILS
Name: ${customer.name}
Phone: ${customer.phone}
Address: ${customer.address}
District: ${customer.district}
State: ${customer.state}
PIN Code: ${customer.pincode}

ORDER DETAILS
${itemsText}

Total: AED ${cartTotal.toFixed(2)}

Please confirm my order and delivery details.
    `.trim();

    const whatsappUrl =
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, "_blank");

    setOrderMessage(
      "Your order details are ready in WhatsApp. Send the message to confirm your order."
    );
  }

  function goHome() {
    setSelectedProduct(null);
    setShowCart(false);
    setCheckout(false);
    setOrderMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="app">
      <header className="navbar">
        <button className="brand" onClick={goHome}>
          <img src="/arrayhan-logo.png.jpeg" alt="Arrayhan Perfumes logo" />
          <span className="brand-name">
            ARRAYHAN<small>PERFUMES</small>
          </span>
        </button>

        <nav className="nav-links">
          <a href="#home" onClick={goHome}>Home</a>
          <a href="#collection" onClick={goHome}>Collection</a>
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
                <p className="eyebrow">THE ART OF ARABIAN FRAGRANCE</p>
                <h1>
                  Feel the Best.<br />
                  <span>Smell Unforgettable.</span>
                </h1>
                <p className="hero-description">
                  Discover Arabian perfumes, oud and signature fragrances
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
                <p>Explore our Arabian fragrance collection.</p>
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
                      className={category === item ? "category active" : "category"}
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
                      <span className="product-badge">{product.category}</span>
                    </button>

                    <div className="product-info">
                      <button
                        className="product-title"
                        onClick={() => openProduct(product)}
                      >
                        {product.name}
                      </button>

                      <p className="product-subtitle">
                        {product.audience} · {product.size}
                      </p>

                      <div className="product-bottom">
                        <p className="product-price">
                          AED {product.price.toFixed(2)}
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
                At Arrayhan Perfumes, discover Arabian fragrances that
                reflect your style, personality and special moments.
              </p>
            </section>

            <section className="contact section" id="contact">
              <p className="eyebrow">WE ARE HERE TO HELP</p>
              <h2>Have Questions?</h2>
              <p>Contact us on WhatsApp for product and order enquiries.</p>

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
                  AED {selectedProduct.price.toFixed(2)}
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
                  <p className="success-message">{orderMessage}</p>
                )}

                <p className="delivery-note">
                  Delivery availability and charges will be confirmed when ordering.
                </p>
              </div>
            </div>
          </section>
        )}

        {showCart && (
          <section className="cart-section section" id="cart">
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
                  onClick={() => setShowCart(false)}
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

                    <label htmlFor="customer-address">Full Address</label>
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
                      Please check your PIN Code before placing your order.
                    </p>

                    <div className="checkout-total">
                      Order Total: AED {cartTotal.toFixed(2)}
                    </div>

                    <button type="submit" className="whatsapp-button">
                      Order via WhatsApp →
                    </button>

                    {orderMessage && (
                      <p
                        className={
                          orderMessage.startsWith("Your order")
                            ? "success-message"
                            : "error-message"
                        }
                        role="status"
                      >
                        {orderMessage}
                      </p>
                    )}

                    <p className="payment-note">
                      Online payment is not integrated yet. Payment and
                      delivery arrangements will be confirmed through WhatsApp.
                    </p>
                  </form>
                )}
              </>
            )}
          </section>
        )}
      </main>

      <footer className="footer">
        <div className="footer-brand">
          <img src="/arrayhan-logo.png.jpeg" alt="Arrayhan Perfumes Logo" />
          ARRAYHAN PERFUMES
        </div>
        <p>Feel the Best.</p>
        <small>
          © {new Date().getFullYear()} Arrayhan Perfumes. All rights reserved.
        </small>
      </footer>
    </div>
  );
}

export default App;