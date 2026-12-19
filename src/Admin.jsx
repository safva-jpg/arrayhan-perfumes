import { useState } from "react";
import "./Admin.css";


const API_URL = "https://arrayhan-perfumes.onrender.com";

const formatPrice = (amount, currency = "INR") => {
  const symbols = {
    AED: "AED",
    INR: "₹",
    SAR: "SAR",
    USD: "$",
    GBP: "£",
    QAR: "QAR",
    OMR: "OMR",
    KWD: "KWD",
  };

  return `${symbols[currency] || currency} ${Number(amount || 0).toLocaleString(
    "en-IN",
    { maximumFractionDigits: 2 }
  )}`;
};

function Admin() {
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
const [showProductForm, setShowProductForm] = useState(false);
const [productForm, setProductForm] = useState({
  name: "",
  category: "Perfume",
  size: "",
  price: "",
  prices: {
    AED: "",
    INR: "",
    SAR: "",
    USD: "",
    GBP: "",
    QAR: "",
    OMR: "",
    KWD: "",
  },
  image: "",
  description: "",
});
const [editingProduct, setEditingProduct] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const filteredOrders = orders.filter((order) => {
  const searchText = search.toLowerCase();

  return (
    order._id.toLowerCase().includes(searchText) ||
    order.customer?.name?.toLowerCase().includes(searchText)
  );
});
  const [loading, setLoading] = useState(false);
const [refreshing, setRefreshing] = useState(false);
  async function handleLogin(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      setToken(data.token);
await fetchOrders(data.token);
await fetchProducts(data.token);

    } catch (err) {
      setError(err.message || "Unable to login");
    } finally {
      setLoading(false);
    }
  }

  async function fetchOrders(adminToken) {
    try {
      const response = await fetch(`${API_URL}/api/admin/orders`, {
        headers: {
          Authorization: `Bearer ${adminToken}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load orders");
      }

      setOrders(data);
    } catch (err) {
      setError(err.message);
    }
  }

  async function fetchProducts(adminToken) {
  try {
    const response = await fetch(`${API_URL}/api/products`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load products");
    }

    setProducts(data.products || []);
  } catch (err) {
    setError(err.message);
  }
}

  async function refreshOrders() {
  setRefreshing(true);
  await fetchOrders(token);
  setRefreshing(false);
}

async function saveProduct(event) {
  event.preventDefault();

  try {
    const url = editingProduct
      ? `${API_URL}/api/admin/products/${editingProduct._id}`
      : `${API_URL}/api/admin/products`;

    const response = await fetch(url, {
      method: editingProduct ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(productForm),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to save product");
    }

    alert(editingProduct ? "Product updated!" : "Product added!");

    setProductForm({
  name: "",
  category: "Perfume",
  size: "",
  price: "",
  prices: {
    AED: "",
    INR: "",
    SAR: "",
    USD: "",
    GBP: "",
    QAR: "",
    OMR: "",
    KWD: "",
  },
  image: "",
  description: "",
});
    setEditingProduct(null);
    setShowProductForm(false);

    await fetchProducts(token);
  } catch (error) {
    alert(error.message);
  }
}
async function deleteProduct(productId) {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this product?"
  );

  if (!confirmDelete) return;

  try {
    const response = await fetch(
      `${API_URL}/api/admin/products/${productId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to delete product");
    }

    alert("Product deleted successfully!");

    await fetchProducts(token);
  } catch (error) {
    alert(error.message);
  }
}

  async function updateStatus(orderId, status) {
  try {
    const response = await fetch(
      `${API_URL}/api/admin/orders/${orderId}/status`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Status update failed");
    }

    await fetchOrders(token);
    alert("Order status updated successfully!");
  } catch (error) {
    alert(error.message);
  }
}

  function logout() {
    setToken("");
    setPassword("");
    setOrders([]);
    setError("");
  }

  if (!token) {
    return (
      <div className="admin-page">
        <form className="admin-login" onSubmit={handleLogin}>
          <p className="admin-eyebrow">ARRAYHAN PERFUMES</p>
          <h1>Admin Login</h1>
          <p>Enter your admin password to continue.</p>

          <input
            type="password"
            placeholder="Admin Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>

          {error && <p className="admin-error">{error}</p>}
        </form>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <p className="admin-eyebrow">ARRAYHAN PERFUMES</p>
          <h1>Admin Dashboard</h1>
          <p>Manage and view customer orders.</p>
        </div>

        <button className="admin-logout" onClick={logout}>
          Logout
        </button>
      </div>

      <div className="admin-products-section">
  <h2>Product Management</h2>

  <button
    onClick={() => {
      setEditingProduct(null);
      setProductForm({
  name: "",
  category: "Perfume",
  size: "",
  price: "",
  prices: {
    AED: "",
    INR: "",
    SAR: "",
    USD: "",
    GBP: "",
    QAR: "",
    OMR: "",
    KWD: "",
  },
  image: "",
  description: "",
});
      setShowProductForm(!showProductForm);
    }}
  >
    + Add New Product
  </button>
</div>

{showProductForm && (
  <form className="admin-product-form" onSubmit={saveProduct}>
    <h3>{editingProduct ? "Edit Product" : "Add New Product"}</h3>

    <input
      type="text"
      placeholder="Product Name"
      value={productForm.name}
      onChange={(e) =>
        setProductForm({ ...productForm, name: e.target.value })
      }
      required
    />

    <select
      value={productForm.category}
      onChange={(e) =>
        setProductForm({ ...productForm, category: e.target.value })
      }
    >
      <option value="Perfume">Perfume</option>
      <option value="Oud">Oud</option>
      <option value="Attar">Attar</option>
      <option value="Bakhoor">Bakhoor</option>
    </select>

    <input
      type="text"
      placeholder="Size (e.g. 100ml)"
      value={productForm.size}
      onChange={(e) =>
        setProductForm({ ...productForm, size: e.target.value })
      }
      required
    />

    <div className="price-inputs">
  {["AED", "INR", "SAR", "USD", "GBP", "QAR", "OMR", "KWD"].map(
    (currency) => (
      <input
        key={currency}
        type="number"
        min="0"
        step="0.01"
        placeholder={`Price in ${currency}`}
        value={productForm.prices[currency]}
        onChange={(e) =>
          setProductForm({
            ...productForm,
            price:
              currency === "AED" ? e.target.value : productForm.price,
            prices: {
              ...productForm.prices,
              [currency]: e.target.value,
            },
          })
        }
        required={currency === "AED"}
      />
    )
  )}
</div>

    <input
      type="text"
      placeholder="Product Image Path or URL"
      value={productForm.image}
      onChange={(e) =>
        setProductForm({ ...productForm, image: e.target.value })
      }
    />

    <textarea
      placeholder="Product Description"
      value={productForm.description}
      onChange={(e) =>
        setProductForm({ ...productForm, description: e.target.value })
      }
    />

    <button type="submit">
      {editingProduct ? "Update Product" : "Save Product"}
    </button>

    <button
      type="button"
      onClick={() => {
        setShowProductForm(false);
        setEditingProduct(null);
      }}
    >
      Cancel
    </button>
  </form>
)}

<div className="admin-products-list">
  <h3>All Products ({products.length})</h3>

  {products.length === 0 ? (
    <p>No products added yet.</p>
  ) : (
    products.map((product) => (
      <div className="admin-product-item" key={product._id}>
        <div>
          <h4>{product.name}</h4>
          <p>{product.category} | {product.size}</p>
          <p>
  {Object.entries(product.prices || {}).some(
    ([currency, price]) => Number(price) > 0
  ) ? (
    Object.entries(product.prices || {})
      .filter(([currency, price]) => Number(price) > 0)
      .map(([currency, price]) => (
        <span key={currency}>
          {currency} {Number(price).toFixed(2)}{" "}
        </span>
      ))
  ) : (
    `AED ${Number(product.price).toFixed(2)}`
  )}
</p>
        </div>

        <div>
          <button
            onClick={() => {
              setEditingProduct(product);
              setProductForm({
  name: product.name,
  category: product.category,
  size: product.size,
  price: product.price,
  prices: {
    AED: product.prices?.AED ?? product.price ?? "",
    INR: product.prices?.INR ?? "",
    SAR: product.prices?.SAR ?? "",
    USD: product.prices?.USD ?? "",
    GBP: product.prices?.GBP ?? "",
    QAR: product.prices?.QAR ?? "",
    OMR: product.prices?.OMR ?? "",
    KWD: product.prices?.KWD ?? "",
  },
  image: product.image || "",
  description: product.description || "",
});
              setShowProductForm(true);
            }}
          >
            Edit
          </button>

          <button onClick={() => deleteProduct(product._id)}>
            Delete
          </button>
        </div>
      </div>
    ))
  )}
</div>

      <div className="admin-summary">
  <div className="summary-card">
    <h3>Total Orders</h3>
    <p>{orders.length}</p>
  </div>

  <div className="summary-card">
  <h3>Total Sales</h3>

  {["AED", "INR", "SAR", "USD", "GBP", "QAR", "OMR", "KWD"].map(
    (currency) => {
      const currencyTotal = orders
        .filter((order) => (order.currency || "INR") === currency)
        .reduce(
          (total, order) => total + Number(order.total || 0),
          0
        );

      return (
        <p key={currency}>
          {currency} {currencyTotal.toLocaleString("en-IN", {
            maximumFractionDigits: 2,
          })}
        </p>
      );
    }
  )}
</div>

  <div className="summary-card">
    <h3>Pending Orders</h3>
    <p>{orders.filter((order) => (order.status || "Pending") === "Pending").length}</p>
  </div>

  <div className="summary-card">
    <h3>Delivered Orders</h3>
    <p>{orders.filter((order) => order.status === "Delivered").length}</p>
  </div>
</div>

<button
  className="admin-refresh"
  onClick={refreshOrders}
  disabled={refreshing}
>
  {refreshing ? "Refreshing..." : "🔄 Refresh Orders"}
</button>
<input
  type="text"
  placeholder="Search by Order ID or customer name..."
  className="admin-search"
  value={search}
  onChange={(e) => setSearch(e.target.value)}
/>


      {error && <p className="admin-error">{error}</p>}

      {orders.length === 0 ? (
        <div className="admin-empty">
          <h2>No orders found</h2>
          <p>Customer orders will appear here.</p>
        </div>
      ) : (
        <div className="admin-orders">
          {filteredOrders.map((order) => (
            <div className="admin-order-card" key={order._id}>
              <div className="admin-order-heading">
                <h2>Order #{order._id}</h2>
                <select
                value={order.status || "Pending"}
                onChange={(event) =>
                    updateStatus(order._id, event.target.value)
                    }
                    >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        </select>
              </div>

              <p>
                <strong>Date:</strong>{" "}
                {order.createdAt
                  ? new Date(order.createdAt).toLocaleString()
                  : "Not available"}
              </p>

              <div className="admin-customer">
                <h3>Customer Details</h3>
                <p><strong>Name:</strong> {order.customer?.name}</p>
                <p><strong>Phone:</strong> {order.customer?.phone}</p>
                <p><strong>Address:</strong> {order.customer?.address}</p>
                <p><strong>District:</strong> {order.customer?.district}</p>
                <p><strong>State:</strong> {order.customer?.state}</p>
                <p><strong>PIN Code:</strong> {order.customer?.pincode}</p>
              </div>

              <div className="admin-products">
                <h3>Ordered Products</h3>

                {order.items?.map((item, index) => (
                  <div
                    className="admin-product"
                    key={`${item.productId}-${index}`}
                  >
                    {item.image && (
                      <img src={item.image} alt={item.name} />
                    )}

                    <div>
                      <strong>{item.name}</strong>
<p>Quantity: {item.quantity}</p>
<p>
  Price: {formatPrice(
    Number(item.price),
    order.currency || "INR"
  )}
</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="admin-order-total">
  Total: {formatPrice(
    Number(order.total),
    order.currency || "INR"
  )}
</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Admin;