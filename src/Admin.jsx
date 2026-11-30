import { useState } from "react";
import "./Admin.css";


const API_URL = "https://arrayhan-perfumes.onrender.com";

const AED_TO_INR = 25.18;

const getIndiaPrice = (aedPrice) =>
  Math.round((aedPrice * AED_TO_INR) / 10) * 10;

function Admin() {
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [orders, setOrders] = useState([]);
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

  async function refreshOrders() {
  setRefreshing(true);
  await fetchOrders(token);
  setRefreshing(false);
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

      <div className="admin-summary">
  <div className="summary-card">
    <h3>Total Orders</h3>
    <p>{orders.length}</p>
  </div>

  <div className="summary-card">
  <h3>Total Sales</h3>
  <p>
    AED{" "}
    {orders
      .reduce((total, order) => total + Number(order.total || 0), 0)
      .toFixed(2)}
  </p>
  <p>
  ₹{" "}
  {(
    Math.round(
      (orders.reduce(
        (total, order) => total + Number(order.total || 0),
        0
      ) * 25.18) / 10
    ) * 10
  ).toLocaleString("en-IN")}
</p>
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
  Price: AED {Number(item.price).toFixed(2)}
  <br />
  ₹ {getIndiaPrice(Number(item.price)).toLocaleString("en-IN")}
</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="admin-order-total">
                Total: AED {Number(order.total).toFixed(2)}
<br />
₹ {getIndiaPrice(Number(order.total)).toLocaleString("en-IN")}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Admin;