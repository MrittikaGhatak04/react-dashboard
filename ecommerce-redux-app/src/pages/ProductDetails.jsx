import { useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../features/cart/cartSlice";
import { ArrowLeft, ShoppingCart, Star } from "lucide-react";

function ProductDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();

  const product = useSelector((state) => state.products.entities[id]);
  const status = useSelector((state) => state.products.status);

  if (status === "loading" || status === "idle") {
    return <div className="message">Loading product...</div>;
  }

  if (!product) {
    return (
      <div className="message">
        <p>Product not found.</p>
        <Link to="/" className="primary-button">Back to shop</Link>
      </div>
    );
  }

  return (
    <main className="container details-page">
      <Link to="/" className="back-link">
        <ArrowLeft size={17} /> Back to shop
      </Link>

      <div className="details-layout">
        <div className="details-image">
          <img src={product.image} alt={product.title} />
        </div>

        <div className="details-info">
          <span className="category-label">{product.category}</span>
          <h1>{product.title}</h1>

          <div className="product-rating">
            <Star size={17} fill="currentColor" />
            {product.rating?.rate} ({product.rating?.count} reviews)
          </div>

          <h2>₹{(product.price * 85).toFixed(0)}</h2>
          <p>{product.description}</p>

          <button
            className="primary-button"
            onClick={() => dispatch(addToCart(product))}
          >
            <ShoppingCart size={18} /> Add to cart
          </button>
        </div>
      </div>
    </main>
  );
}

export default ProductDetails;