import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  selectCartItems,
  selectCartSubtotal,
  selectCartDiscount,
  selectCartTax,
  selectCartTotal,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
} from "../features/cart/cartSlice";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";

function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartSubtotal);
  const discount = useSelector(selectCartDiscount);
  const tax = useSelector(selectCartTax);
  const total = useSelector(selectCartTotal);

  const money = (amount) => `₹${(amount * 85).toFixed(2)}`;

  if (items.length === 0) {
    return (
      <main className="container empty-state">
        <ShoppingBag size={55} />
        <h2>Your cart is empty</h2>
        <p>Looks like you haven't added anything yet.</p>
        <Link to="/" className="primary-button">Explore products</Link>
      </main>
    );
  }

  return (
    <main className="container page-section">
      <span className="eyebrow">YOUR BAG</span>
      <h1 className="page-title">Shopping cart</h1>

      <div className="cart-layout">
        <div className="cart-items">
          {items.map((item) => (
            <div className="cart-item" key={item.id}>
              <img src={item.image} alt={item.title} />

              <div className="cart-item-info">
                <h3>{item.title}</h3>
                <p>{money(item.price)}</p>

                <div className="quantity-control">
                  <button onClick={() => dispatch(decreaseQuantity(item.id))}>
                    <Minus size={15} />
                  </button>
                  <span>{item.quantity}</span>
                  <button onClick={() => dispatch(increaseQuantity(item.id))}>
                    <Plus size={15} />
                  </button>
                </div>
              </div>

              <button
                className="remove-button"
                onClick={() => dispatch(removeFromCart(item.id))}
                aria-label="Remove item"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>

        <aside className="summary-card">
          <h2>Order summary</h2>
          <div className="summary-row">
            <span>Subtotal</span><strong>{money(subtotal)}</strong>
          </div>
          <div className="summary-row discount">
            <span>Discount (10% on ₹3,000+)</span>
            <strong>-{money(discount)}</strong>
          </div>
          <div className="summary-row">
            <span>Tax (5%)</span><strong>{money(tax)}</strong>
          </div>
          <div className="summary-total">
            <span>Total</span><strong>{money(total)}</strong>
          </div>

          <button
            className="primary-button full-button"
            onClick={() => navigate("/checkout")}
          >
            Proceed to checkout
          </button>
          <Link to="/" className="continue-link">Continue shopping</Link>
        </aside>
      </div>
    </main>
  );
}

export default Cart;