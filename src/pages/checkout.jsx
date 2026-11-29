
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ShoppingBag,
  CreditCard,
  CheckCircle,
} from "lucide-react";
import { supabase } from "../supabase";

export default function Checkout() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [cart] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("amora_cart"));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const tableParam = searchParams.get("table");
  const table =
    tableParam && /^[1-9][0-9]*$/.test(tableParam)
      ? Number(tableParam)
      : null;

  const [payment, setPayment] = useState("Cash at Counter");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [orderNumber, setOrderNumber] = useState(null);

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  );

  const handlePlaceOrder = async (event) => {
    event.preventDefault();

    if (!table) {
      alert("Please scan the QR code at your table to place an order.");
      return;
    }

    if (!cart.length) {
      alert("Your cart is empty!");
      return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);

    try {
      const orderItems = cart.map((item) => ({
        id: item.id,
        quantity: Number(item.quantity),
      }));

      const { data, error } = await supabase.rpc("place_cafe_order", {
        p_customer_name: name.trim(),
        p_phone: phone,
        p_table_number: table,
        p_payment_method: payment,
        p_items: orderItems,
      });

      if (error) {
        throw error;
      }

      setOrderNumber(data);
      localStorage.removeItem("amora_cart");
      setSuccess(true);
    } catch (error) {
      console.error("Order error:", error);
      alert(error.message || "Order could not be placed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="checkout-success">
        <CheckCircle size={65} />
        <h1>Thank You!</h1>
        <h2>Your Order Has Been Placed</h2>
        <p>Your order has been saved successfully.</p>
        {orderNumber && (
          <p>
            <strong>Order ID:</strong> {orderNumber}
          </p>
        )}
        <Link to="/" className="checkout-home-btn">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <header className="checkout-header">
        <Link to="/" className="checkout-brand">
          <span className="brand-mark">CA</span>
          CAFE AMORA
        </Link>

        <Link to="/menu" className="checkout-back">
          <ArrowLeft size={17} /> Back to Menu
        </Link>
      </header>

      <section className="checkout-title">
        <span>ALMOST THERE</span>
        <h1>Complete Your Order</h1>
        <p>Just a few details before your delicious food is ready.</p>
      </section>

      <form className="checkout-layout" onSubmit={handlePlaceOrder}>
        <div className="checkout-form-card">
          <h2>Customer Details</h2>

          <label>Full Name</label>
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label>Mobile Number</label>
          <input
            type="tel"
            placeholder="10-digit mobile number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            pattern="[0-9]{10}"
            maxLength={10}
            required
          />

          <label>Table Number</label>
          <input
            type="text"
            value={table ? `Table ${table}` : "Please scan your table QR code"}
            readOnly
            required
          />

          <h2 className="payment-heading">Payment Method</h2>

          <label className="payment-option">
            <input
              type="radio"
              name="payment"
              value="UPI"
              checked={payment === "UPI"}
              onChange={(e) => setPayment(e.target.value)}
            />
            <CreditCard size={20} />
            <span>UPI Payment</span>
          </label>

          <label className="payment-option">
            <input
              type="radio"
              name="payment"
              value="Cash at Counter"
              checked={payment === "Cash at Counter"}
              onChange={(e) => setPayment(e.target.value)}
            />
            <ShoppingBag size={20} />
            <span>Cash at Counter</span>
          </label>

          <button
            type="submit"
            className="place-order-btn"
            disabled={loading || cart.length === 0 || !table}
          >
            {loading ? "Placing Order..." : `Place Order · ₹${total}`}
          </button>
        </div>

        <div className="checkout-summary">
          <h2>Your Order</h2>

          {cart.length === 0 ? (
            <p>Your cart is empty.</p>
          ) : (
            cart.map((item) => (
              <div className="checkout-item" key={item.id}>
                <div>
                  <strong>{item.name}</strong>
                  <p>Quantity: {item.quantity}</p>
                </div>
                <strong>₹{item.price * item.quantity}</strong>
              </div>
            ))
          )}

          <div className="checkout-total">
            <span>Total Amount</span>
            <strong>₹{total}</strong>
          </div>
        </div>
      </form>
    </div>
  );
}
