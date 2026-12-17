import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { PackageCheck } from "lucide-react";

function Orders() {
  const orders = useSelector((state) => state.orders.items);

  return (
    <main className="container page-section">
      <span className="eyebrow">YOUR PURCHASES</span>
      <h1 className="page-title">Order history</h1>

      {orders.length === 0 ? (
        <div className="empty-state">
          <PackageCheck size={55} />
          <h2>No orders yet</h2>
          <p>Your confirmed orders will appear here.</p>
          <Link to="/" className="primary-button">Start shopping</Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div className="order-heading">
                <div>
                  <span className="eyebrow">ORDER ID</span>
                  <h3>{order.id}</h3>
                  <small>{new Date(order.date).toLocaleString()}</small>
                </div>
                <span className="status-badge">{order.status}</span>
              </div>

              <div className="order-products">
                {order.products.map((product) => (
                  <div key={product.id} className="order-product">
                    <img src={product.image} alt={product.title} />
                    <span>{product.title} × {product.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="order-total">
                <span>Order total</span>
                <strong>₹{(order.total * 85).toFixed(2)}</strong>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default Orders;