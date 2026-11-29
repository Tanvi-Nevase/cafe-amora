
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  ShoppingBag,
  IndianRupee,
  Clock,
  RefreshCw,
  ChefHat,
} from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "../supabase";

export default function Admin() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refreshOrders() {
    setError("");

    const { data, error: orderError } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (orderError) {
      setError(orderError.message);
      setLoading(false);
      return;
    }

    const ids = (data || []).map((order) => order.id);

    let items = [];

    if (ids.length > 0) {
      const { data: itemData, error: itemError } = await supabase
        .from("order_items")
        .select("*")
        .in("order_id", ids);

      if (itemError) {
        setError(itemError.message);
        setLoading(false);
        return;
      }

      items = itemData || [];
    }

    setOrders(
      (data || []).map((order) => ({
        ...order,
        items: items.filter((item) => item.order_id === order.id),
      }))
    );

    setLoading(false);
  }

  useEffect(() => {
    refreshOrders();

    const interval = setInterval(refreshOrders, 5000);

    return () => clearInterval(interval);
  }, []);

  const totalSales = orders.reduce(
    (sum, order) => sum + Number(order.total_amount || 0),
    0
  );

  const pendingOrders = orders.filter(
    (order) => order.status === "Pending" || order.status === "New"
  ).length;

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <span>CA</span>
          <div>
            <h2>CAFE AMORA</h2>
            <p>ADMIN PANEL</p>
          </div>
        </div>

        <nav className="admin-nav">
          <a href="#dashboard" className="active">
            <LayoutDashboard size={19} /> Dashboard
          </a>
          <a href="#orders">
            <ShoppingBag size={19} /> Orders
          </a>
        </nav>

        <Link to="/kitchen" className="admin-logout">
          <ChefHat size={18} /> Kitchen Panel
        </Link>

        <Link to="/" className="admin-logout">
          Back to Website
        </Link>
      </aside>

      <main className="admin-main" id="dashboard">
        <header className="admin-header">
          <div>
            <span>CAFE AMORA / ADMIN</span>
            <h1>Dashboard</h1>
            <p>Welcome back! Here's what's happening today.</p>
          </div>

          <button className="admin-refresh" onClick={refreshOrders}>
            <RefreshCw size={17} /> Refresh Orders
          </button>
        </header>

        <section className="admin-stats">
          <div className="admin-stat-card">
            <span><ShoppingBag size={20} /></span>
            <p>Total Orders</p>
            <h2>{orders.length}</h2>
          </div>

          <div className="admin-stat-card">
            <span><IndianRupee size={20} /></span>
            <p>Total Sales</p>
            <h2>₹{totalSales.toFixed(2)}</h2>
          </div>

          <div className="admin-stat-card">
            <span><Clock size={20} /></span>
            <p>Pending Orders</p>
            <h2>{pendingOrders}</h2>
          </div>
        </section>

        <section className="admin-orders" id="orders">
          <div className="admin-section-heading">
            <div>
              <h2>Recent Orders</h2>
              <p>Live customer orders from Supabase.</p>
            </div>
            <span>{orders.length} Orders</span>
          </div>

          {loading ? (
            <p>Loading orders...</p>
          ) : error ? (
            <p style={{ color: "red" }}>Error: {error}</p>
          ) : orders.length === 0 ? (
            <div className="admin-empty">
              <ShoppingBag size={40} />
              <h3>No Orders Yet</h3>
              <p>New customer orders will appear here.</p>
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Table</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>#{String(order.order_number || order.id.slice(-6))}</td>
                      <td>
                        <strong>{order.customer_name || "Guest"}</strong>
                        <small>{order.phone || ""}</small>
                      </td>
                      <td>
                        {order.items.map((item) => (
                          <div key={item.id}>
                            {item.item_name} × {item.quantity}
                          </div>
                        ))}
                      </td>
                      <td>{order.table_number || "N/A"}</td>
                      <td><strong>₹{Number(order.total_amount || 0).toFixed(2)}</strong></td>
                      <td>{order.payment_method || "N/A"}</td>
                      <td>{order.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
