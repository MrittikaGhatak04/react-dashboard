import { Link } from "react-router-dom";
import { ShoppingCart, Star } from "lucide-react";
import { useDispatch } from "react-redux";
import { addToCart } from "../features/cart/cartSlice";

function ProductCard({ product }) {
  const dispatch = useDispatch();

  return (
    <article className="product-card">
      <Link to={`/product/${product.id}`} className="product-image">
        <img src={product.image} alt={product.title} />
      </Link>

      <div className="product-info">
        <span className="category-label">{product.category}</span>
        <Link to={`/product/${product.id}`} className="product-title">
          {product.title}
        </Link>

        <div className="product-rating">
          <Star size={15} fill="currentColor" />
          {product.rating?.rate ?? "N/A"}
        </div>

        <div className="product-bottom">
          <strong>₹{(product.price * 85).toFixed(0)}</strong>
          <button
            className="add-button"
            onClick={() => dispatch(addToCart(product))}
            aria-label="Add to cart"
          >
            <ShoppingCart size={17} />
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;