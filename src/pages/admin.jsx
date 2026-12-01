
import { useEffect, useState } from "react";
import {
  LayoutDashboard, ShoppingBag, IndianRupee, Clock, RefreshCw,
  ChefHat, Store, Users, ArrowUpRight, Coffee, ExternalLink,
  TrendingUp, CreditCard, Receipt, Package, Wallet
} from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "../supabase";
import "./admin.css";

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "sales", label: "Sales", icon: IndianRupee },
  { id: "expenses", label: "Expenses & Profit", icon: Wallet },
  { id: "payments", label: "Payment Collection", icon: CreditCard },
  { id: "best-selling", label: "Best Selling Items", icon: TrendingUp },
  { id: "performance", label: "Item Performance", icon: Package },
  { id: "billing", label: "Recent Billing History", icon: Receipt },
  { id: "orders", label: "Orders", icon: ShoppingBag },
];

function OrdersTable({ data, loading, error }) {
  if (loading) return <div className="am-message">Loading orders...</div>;
  if (error) return <div className="am-message am-error">Error: {error}</div>;

  if (!data.length) {
    return (
      <div className="am-empty">
        <ShoppingBag size={30} />
        <h3>No Orders Yet</h3>
        <p>New customer orders will appear here.</p>
      </div>
    );
  }

  return (
    <div className="am-table-scroll">
      <table className="am-table">
        <thead>
          <tr>
            <th>ORDER ID</th>
            <th>CUSTOMER</th>
            <th>ITEMS</th>
            <th>TABLE</th>
            <th>TOTAL</th>
            <th>PAYMENT</th>
            <th>STATUS</th>
          </tr>
        </thead>
        <tbody>
          {data.map((order) => (
            <tr key={order.id}>
              <td>
                <strong className="am-order-id">
                  #{String(order.order_number || order.id.slice(-6))}
                </strong>
                <small>
                  {new Date(order.created_at).toLocaleString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </small>
              </td>
              <td>
                <strong>{order.customer_name || "Guest"}</strong>
                <small>{order.phone || "No phone"}</small>
              </td>
              <td>
                <div className="am-item-list">
                  {(order.items || []).map((item) => (
                    <div key={item.id}>
                      {item.item_name} × {item.quantity}
                    </div>
                  ))}
                </div>
              </td>
              <td>
                <span className="am-table-number">
                  {order.table_number ? `Table ${order.table_number}` : "N/A"}
                </span>
              </td>
              <td><strong>{money(order.total_amount)}</strong></td>
              <td>{order.payment_method || "N/A"}</td>
              <td>
                <span className={`am-status ${
                  (order.status || "").toLowerCase() === "ready"
                    ? "ready"
                    : (order.status || "").toLowerCase() === "preparing"
                    ? "preparing"
                    : ["pending", "new"].includes(
                        (order.status || "").toLowerCase()
                      )
                    ? "pending"
                    : "other"
                }`}>
                  {order.status || "Unknown"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Admin() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [activeSection, setActiveSection] = useState("dashboard");

  async function refreshOrders() {
    setError("");
    setRefreshing(true);

    const { data, error: orderError } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (orderError) {
      console.log("ORDERS ERROR:", orderError);
console.log("ORDERS DATA:", data);
      setError(orderError.message);
      setLoading(false);
      setRefreshing(false);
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
        console.log("ITEMS ERROR:", itemError);
console.log("ITEMS DATA:", itemData);
        setError(itemError.message);
        setLoading(false);
        setRefreshing(false);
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
    setRefreshing(false);
  }

  useEffect(() => {
    refreshOrders();
    const interval = setInterval(refreshOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  const totalSales = orders.reduce(
    (sum, order) => sum + Number(order.total_amount || 0), 0
  );

  const pendingOrders = orders.filter((order) =>
    ["pending", "new"].includes((order.status || "").toLowerCase())
  ).length;

  const customers = new Set(
    orders.map((order) => order.phone).filter(Boolean)
  ).size;

  const today = new Date().toDateString();
  const todayOrders = orders.filter(
    (order) => new Date(order.created_at).toDateString() === today
  );

  const todaySales = todayOrders.reduce(
    (sum, order) => sum + Number(order.total_amount || 0), 0
  );

  const paymentData = {};
  orders.forEach((order) => {
    const method = order.payment_method || "Other";
    paymentData[method] =
      (paymentData[method] || 0) + Number(order.total_amount || 0);
  });

  const itemData = {};
  orders.forEach((order) => {
    (order.items || []).forEach((item) => {
      const name = item.item_name || "Unknown Item";
      const quantity = Number(item.quantity || 0);
      const revenue = quantity * Number(item.unit_price || 0);

      if (!itemData[name]) {
        itemData[name] = { name, quantity: 0, revenue: 0 };
      }

      itemData[name].quantity += quantity;
      itemData[name].revenue += revenue;
    });
  });

  const itemPerformance = Object.values(itemData).sort(
    (a, b) => b.quantity - a.quantity
  );

  const bestSelling = itemPerformance.slice(0, 5);

  const activeTitle =
    navItems.find((item) => item.id === activeSection)?.label || "Dashboard";

  return (
    <div className="am-admin-layout">
      <aside className="am-sidebar">
        <div className="am-brand">
          <div className="am-brand-logo">CA</div>
          <div>
            <h2>Cafe Amora</h2>
            <p>OWNER PANEL</p>
          </div>
        </div>

        <nav className="am-navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`am-nav-link ${
                  activeSection === item.id ? "active" : ""
                }`}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="am-sidebar-bottom">
          <div className="am-sidebar-label">QUICK ACCESS</div>

          <Link to="/kitchen" className="am-nav-link">
            <ChefHat size={19} />
            <span>Kitchen Panel</span>
            <ExternalLink size={14} className="am-external" />
          </Link>

          <Link to="/" className="am-nav-link">
            <Store size={19} />
            <span>View Website</span>
            <ExternalLink size={14} className="am-external" />
          </Link>

          <div className="am-sidebar-footer">
            <div className="am-footer-icon"><Coffee size={20} /></div>
            <div>
              <strong>Cafe Amora</strong>
              <span>Shirwal, Maharashtra</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="am-main">
        <header className="am-topbar">
          <div className="am-page-heading">
            <span className="am-breadcrumb"></span>
            <h1>{activeTitle}</h1>
          </div>

          <button
            className="am-refresh-btn"
            onClick={refreshOrders}
            disabled={refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "am-spinning" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </header>

        <div className="am-content">

          {activeSection === "dashboard" && (
            <>
              <section className="am-welcome">
                <div>
                  <span className="am-welcome-small">GOOD DAY 👋</span>
                  <h2>Cafe Amora Overview</h2>
                  <p>Everything about your cafe, in one place.</p>
                </div>
                <div className="am-welcome-coffee">☕</div>
              </section>

              <section className="am-stats-grid">
                <div className="am-stat-card">
                  <div className="am-stat-top">
                    <span className="am-stat-icon sales-icon">
                      <IndianRupee size={22} />
                    </span>
                    <ArrowUpRight size={18} />
                  </div>
                  <p>Total Sales</p>
                  <h2>{money(totalSales)}</h2>
                  <span className="am-stat-note">All recorded orders</span>
                </div>

                <div className="am-stat-card">
                  <div className="am-stat-top">
                    <span className="am-stat-icon orders-icon">
                      <ShoppingBag size={22} />
                    </span>
                    <ArrowUpRight size={18} />
                  </div>
                  <p>Total Orders</p>
                  <h2>{orders.length}</h2>
                  <span className="am-stat-note">All recorded orders</span>
                </div>

                <div className="am-stat-card">
                  <div className="am-stat-top">
                    <span className="am-stat-icon pending-icon">
                      <Clock size={22} />
                    </span>
                    <ArrowUpRight size={18} />
                  </div>
                  <p>Pending Orders</p>
                  <h2>{pendingOrders}</h2>
                  <span className="am-stat-note">Waiting for preparation</span>
                </div>

                <div className="am-stat-card">
                  <div className="am-stat-top">
                    <span className="am-stat-icon customers-icon">
                      <Users size={22} />
                    </span>
                    <ArrowUpRight size={18} />
                  </div>
                  <p>Customers</p>
                  <h2>{customers}</h2>
                  <span className="am-stat-note">Unique phone numbers</span>
                </div>
              </section>

              <section className="am-orders-section">
                <div className="am-section-heading">
                  <div>
                    <span className="am-section-label">ORDER MANAGEMENT</span>
                    <h2>Recent Orders</h2>
                    <p>Live customer orders from your cafe.</p>
                  </div>
                  <span className="am-order-count">{orders.length} Orders</span>
                </div>
                <OrdersTable data={orders.slice(0, 5)} loading={loading} error={error} />
              </section>
            </>
          )}

          {activeSection === "sales" && (
            <section className="am-data-section">
              <div className="am-section-heading">
                <div>
                  <span className="am-section-label">REVENUE REPORT</span>
                  <h2>Sales Overview</h2>
                  <p>Your cafe sales summary.</p>
                </div>
              </div>
              <div className="am-report-grid">
                <div className="am-report-card">
                  <IndianRupee size={24} />
                  <span>Total Sales</span>
                  <h2>{money(totalSales)}</h2>
                  <small>All recorded orders</small>
                </div>
                <div className="am-report-card">
                  <TrendingUp size={24} />
                  <span>Today's Sales</span>
                  <h2>{money(todaySales)}</h2>
                  <small>{todayOrders.length} orders today</small>
                </div>
                <div className="am-report-card">
                  <ShoppingBag size={24} />
                  <span>Total Orders</span>
                  <h2>{orders.length}</h2>
                  <small>All recorded orders</small>
                </div>
              </div>
              <h3 className="am-subheading">Today's Sales Report</h3>
              <OrdersTable data={todayOrders} loading={loading} error={error} />
            </section>
          )}

          {activeSection === "expenses" && (
            <section className="am-data-section">
              <div className="am-section-heading">
                <div>
                  <span className="am-section-label">BUSINESS FINANCE</span>
                  <h2>Expenses & Profit</h2>
                  <p>Track cafe expenses and calculate actual profit.</p>
                </div>
              </div>
              <div className="am-report-grid">
                <div className="am-report-card">
                  <IndianRupee size={24} />
                  <span>Total Revenue</span>
                  <h2>{money(totalSales)}</h2>
                </div>
                <div className="am-report-card">
                  <Wallet size={24} />
                  <span>Total Expenses</span>
                  <h2>Not recorded</h2>
                  <small>Expense records not set up yet</small>
                </div>
                <div className="am-report-card">
                  <TrendingUp size={24} />
                  <span>Net Profit</span>
                  <h2>Not calculated</h2>
                  <small>Add expenses to calculate actual profit</small>
                </div>
              </div>
              <div className="am-info-panel">
                <Wallet size={25} />
                <div>
                  <h3>Expense tracking setup required</h3>
                  <p>
                    Expenses need their own Supabase table. Then you can
                    record rent, electricity, ingredients, salaries and
                    other cafe expenses here.
                  </p>
                </div>
              </div>
            </section>
          )}

          {activeSection === "payments" && (
            <section className="am-data-section">
              <div className="am-section-heading">
                <div>
                  <span className="am-section-label">PAYMENT REPORT</span>
                  <h2>Payment Collection</h2>
                  <p>Collection grouped by payment method.</p>
                </div>
              </div>
              <div className="am-report-grid">
                {Object.entries(paymentData).length === 0 ? (
                  <div className="am-empty">No payment records yet.</div>
                ) : (
                  Object.entries(paymentData).map(([method, amount]) => (
                    <div className="am-report-card" key={method}>
                      <CreditCard size={24} />
                      <span>{method}</span>
                      <h2>{money(amount)}</h2>
                      <small>Collected from recorded orders</small>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}

          {activeSection === "best-selling" && (
            <section className="am-data-section">
              <div className="am-section-heading">
                <div>
                  <span className="am-section-label">TOP PRODUCTS</span>
                  <h2>Best Selling Items</h2>
                  <p>Your five most ordered menu items.</p>
                </div>
              </div>
              {bestSelling.length === 0 ? (
                <div className="am-empty">No item sales available yet.</div>
              ) : (
                <div className="am-performance-list">
                  {bestSelling.map((item, index) => (
                    <div className="am-performance-row" key={item.name}>
                      <div className="am-rank">{index + 1}</div>
                      <div className="am-performance-name">
                        <strong>{item.name}</strong>
                        <span>{item.quantity} units sold</span>
                      </div>
                      <strong>{money(item.revenue)}</strong>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeSection === "performance" && (
            <section className="am-data-section">
              <div className="am-section-heading">
                <div>
                  <span className="am-section-label">PRODUCT ANALYTICS</span>
                  <h2>Item Performance</h2>
                  <p>Quantity sold and revenue for each menu item.</p>
                </div>
              </div>
              {itemPerformance.length === 0 ? (
                <div className="am-empty">No item performance data yet.</div>
              ) : (
                <div className="am-table-scroll">
                  <table className="am-table">
                    <thead>
                      <tr>
                        <th>ITEM NAME</th>
                        <th>QUANTITY SOLD</th>
                        <th>TOTAL REVENUE</th>
                      </tr>
                    </thead>
                    <tbody>
                      {itemPerformance.map((item) => (
                        <tr key={item.name}>
                          <td><strong>{item.name}</strong></td>
                          <td>{item.quantity}</td>
                          <td><strong>{money(item.revenue)}</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {activeSection === "billing" && (
            <section className="am-data-section">
              <div className="am-section-heading">
                <div>
                  <span className="am-section-label">BILLING RECORDS</span>
                  <h2>Recent Billing History</h2>
                  <p>Latest customer bills and payment details.</p>
                </div>
                <span className="am-order-count">{orders.length} Bills</span>
              </div>
              <OrdersTable data={orders.slice(0, 10)} loading={loading} error={error} />
            </section>
          )}

          {activeSection === "orders" && (
            <section className="am-data-section">
              <div className="am-section-heading">
                <div>
                  <span className="am-section-label">ORDER MANAGEMENT</span>
                  <h2>All Orders</h2>
                  <p>Live customer orders from your cafe.</p>
                </div>
                <span className="am-order-count">{orders.length} Orders</span>
              </div>
              <OrdersTable data={orders} loading={loading} error={error} />
            </section>
          )}

          <footer className="am-page-footer">
            <span>© {new Date().getFullYear()} Cafe Amora</span>
            <span>Made with care ☕</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
