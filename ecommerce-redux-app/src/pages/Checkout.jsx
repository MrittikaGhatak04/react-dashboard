import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { placeOrder } from "../features/orders/ordersSlice";
import {
  clearCart,
  selectCartItems,
  selectCartSubtotal,
  selectCartDiscount,
  selectCartTax,
  selectCartTotal,
} from "../features/cart/cartSlice";

function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const items = useSelector(selectCartItems);
  const user = useSelector((state) => state.auth.user);
  const status = useSelector((state) => state.orders.status);

  const subtotal = useSelector(selectCartSubtotal);
  const discount = useSelector(selectCartDiscount);
  const tax = useSelector(selectCartTax);
  const total = useSelector(selectCartTotal);

  const [form, setForm] = useState({
    name: user?.name || "",
    address: "",
    city: "",
    pincode: "",
    phone: "",
  });

  const [error, setError] = useState("");

  const money = (amount) => `₹${(amount * 85).toFixed(2)}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!items.length) {
      setError("Your cart is empty.");
      return;
    }

    try {
      await dispatch(
        placeOrder({
          customer: { ...form, email: user.email },
          products: items,
          subtotal,
          discount,
          tax,
          total,
        })
      ).unwrap();

      dispatch(clearCart());
      navigate("/orders");
    } catch {
      setError("Unable to place your order. Please try again.");
    }
  };

  if (!items.length) {
    return (
      <main className="container empty-state">
        <h2>Your cart is empty</h2>
        <Link to="/" className="primary-button">Continue shopping</Link>
      </main>
    );
  }

  return (
    <main className="container page-section">
      <span className="eyebrow">FINAL STEP</span>
      <h1 className="page-title">Checkout</h1>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <h2>Delivery details</h2>

          <label>Full name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          <label>Delivery address</label>
          <textarea
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />

          <div className="form-grid">
            <div>
              <label>City</label>
              <input
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
            <div>
              <label>PIN code</label>
              <input
                required
                pattern="[0-9]{6}"
                maxLength={6}
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
              />
            </div>
          </div>

          <label>Phone number</label>
          <input
            required
            type="tel"
            pattern="[0-9]{10}"
            maxLength={10}
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />

          {error && <p className="form-error">{error}</p>}

          <button
            type="submit"
            className="primary-button full-button"
            disabled={status === "loading"}
          >
            {status === "loading" ? "Placing order..." : "Place order"}
          </button>
        </form>

        <aside className="summary-card">
          <h2>Your order</h2>
          {items.map((item) => (
            <div className="summary-row" key={item.id}>
              <span>{item.title.slice(0, 22)} × {item.quantity}</span>
              <strong>{money(item.price * item.quantity)}</strong>
            </div>
          ))}
          <div className="summary-row">
            <span>Subtotal</span><strong>{money(subtotal)}</strong>
          </div>
          <div className="summary-row discount">
            <span>Discount</span><strong>-{money(discount)}</strong>
          </div>
          <div className="summary-row">
            <span>Tax</span><strong>{money(tax)}</strong>
          </div>
          <div className="summary-total">
            <span>Total</span><strong>{money(total)}</strong>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default Checkout;