
import { useEffect, useState, useCallback } from "react";
import { supabase } from "../supabase";
import {
  ChefHat,
  RefreshCw,
  Clock,
  CheckCircle,
  LogOut,
  Utensils,
} from "lucide-react";

export default function Kitchen() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    setError("");

    const { data, error: orderError } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (orderError) {
      console.error(orderError);
      setError(orderError.message);
      setLoading(false);
      return;
    }

    const orderIds = (data || []).map((order) => order.id);

    if (orderIds.length === 0) {
      setOrders([]);
      setLoading(false);
      return;
    }

    const { data: itemData, error: itemError } = await supabase
      .from("order_items")
      .select("*")
      .in("order_id", orderIds);

    if (itemError) {
      console.error(itemError);
      setError(itemError.message);
      setLoading(false);
      return;
    }

    const formattedOrders = (data || []).map((order) => ({
      ...order,
      items: (itemData || []).filter(
        (item) => item.order_id === order.id
      ),
    }));

    setOrders(formattedOrders);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadOrders();

    const interval = setInterval(loadOrders, 5000);

    const channel = supabase
      .channel("kitchen-orders")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
        },
        () => loadOrders()
      )
      .subscribe();

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [loadOrders]);

  async function updateStatus(orderId, newStatus) {
    setUpdating(orderId);

    const { error } = await supabase
      .from("orders")
      .update({ status: newStatus })
      .eq("id", orderId);

    if (error) {
      alert("Status update failed: " + error.message);
    } else {
      await loadOrders();
    }

    setUpdating(null);
  }

  async function logout() {
    await supabase.auth.signOut();
  }

  const newOrders = orders.filter(
    (order) => order.status === "Pending" || order.status === "New"
  );

  const preparingOrders = orders.filter(
    (order) => order.status === "Preparing"
  );

  const readyOrders = orders.filter(
    (order) => order.status === "Ready"
  );

  function OrderCard({ order }) {
    const date = new Date(order.created_at).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    return (
      <div className="kitchen-order-card">
        <div className="kitchen-order-top">
          <div>
            <span className="kitchen-order-label">TABLE</span>
            <h2>Table {order.table_number || "N/A"}</h2>
          </div>
          <span className="kitchen-order-time">
            <Clock size={14} /> {date}
          </span>
        </div>

        <div className="kitchen-order-items">
          {order.items.map((item) => (
            <div className="kitchen-item" key={item.id}>
              <strong>{item.quantity} ×</strong>
              <span>{item.item_name}</span>
            </div>
          ))}
        </div>

        <div className="kitchen-order-bottom">
          <span className={`kitchen-status ${order.status.toLowerCase()}`}>
            {order.status}
          </span>

          {order.status === "Pending" || order.status === "New" ? (
            <button
              disabled={updating === order.id}
              onClick={() => updateStatus(order.id, "Preparing")}
            >
              {updating === order.id ? "Updating..." : "Accept Order"}
            </button>
          ) : order.status === "Preparing" ? (
            <button
              disabled={updating === order.id}
              onClick={() => updateStatus(order.id, "Ready")}
            >
              {updating === order.id ? "Updating..." : "Mark Ready"}
            </button>
          ) : (
            <span className="kitchen-ready-text">
              <CheckCircle size={17} /> Completed
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="kitchen-page">
      <header className="kitchen-header">
        <div className="kitchen-brand">
          <ChefHat size={30} />
          <div>
            <h1>CAFE AMORA</h1>
            <p>KITCHEN DISPLAY SYSTEM</p>
          </div>
        </div>

        <div className="kitchen-header-actions">
          <button onClick={loadOrders} className="kitchen-refresh">
            <RefreshCw size={17} /> Refresh
          </button>
          <button onClick={logout} className="kitchen-logout">
            <LogOut size={17} /> Logout
          </button>
        </div>
      </header>

      <main className="kitchen-main">
        <div className="kitchen-welcome">
          <div>
            <span>ORDER MANAGEMENT</span>
            <h2>Kitchen Orders</h2>
            <p>Manage and prepare incoming customer orders.</p>
          </div>
          <div className="kitchen-live">
            <span></span> LIVE UPDATES
          </div>
        </div>

        {error && <p className="kitchen-error">{error}</p>}

        {loading ? (
          <p className="kitchen-loading">Loading orders...</p>
        ) : (
          <div className="kitchen-columns">
            <section className="kitchen-column">
              <h3>
                <Utensils size={19} /> New Orders
                <span>{newOrders.length}</span>
              </h3>
              {newOrders.length === 0 ? (
                <p className="kitchen-empty">No new orders</p>
              ) : (
                newOrders.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))
              )}
            </section>

            <section className="kitchen-column">
              <h3>
                <Clock size={19} /> Preparing
                <span>{preparingOrders.length}</span>
              </h3>
              {preparingOrders.length === 0 ? (
                <p className="kitchen-empty">No orders preparing</p>
              ) : (
                preparingOrders.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))
              )}
            </section>

            <section className="kitchen-column">
              <h3>
                <CheckCircle size={19} /> Ready
                <span>{readyOrders.length}</span>
              </h3>
              {readyOrders.length === 0 ? (
                <p className="kitchen-empty">No ready orders</p>
              ) : (
                readyOrders.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
