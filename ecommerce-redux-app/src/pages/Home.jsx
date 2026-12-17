import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchProducts,
  setCategory,
  setSearch,
  setSort,
  selectFilteredProducts,
} from "../features/products/productsSlice";
import ProductCard from "../components/ProductCard";
import { Search, RefreshCw } from "lucide-react";

function Home() {
  const dispatch = useDispatch();

  const products = useSelector(selectFilteredProducts);
  const { status, error, preferences } = useSelector(
    (state) => state.products
  );

  useEffect(() => {
    if (status === "idle") dispatch(fetchProducts());
  }, [dispatch, status]);

  const categories = [
    "all",
    "electronics",
    "jewelery",
    "men's clothing",
    "women's clothing",
  ];

  return (
    <main className="container">
      <section className="hero">
        <div>
          <span className="eyebrow">THE EVERYDAY STORE</span>
          <h1>Find your next favourite.</h1>
          <p>Discover products selected for your everyday lifestyle.</p>
        </div>
        <div className="hero-decoration">V.</div>
      </section>

      <section className="shop-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">OUR COLLECTION</span>
            <h2>Explore products</h2>
          </div>
          <span className="result-count">{products.length} products</span>
        </div>

        <div className="filters">
          <div className="search-box">
            <Search size={18} />
            <input
              value={preferences.search}
              onChange={(e) => dispatch(setSearch(e.target.value))}
              placeholder="Search products..."
            />
          </div>

          <select
            value={preferences.category}
            onChange={(e) => dispatch(setCategory(e.target.value))}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category === "all"
                  ? "All categories"
                  : category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>

          <select
            value={preferences.sort}
            onChange={(e) => dispatch(setSort(e.target.value))}
          >
            <option value="default">Sort: Default</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>

        {status === "loading" && (
          <div className="message">
            <div className="spinner"></div>
            <p>Loading products...</p>
          </div>
        )}

        {status === "failed" && (
          <div className="message error-message">
            <p>{error}</p>
            <button
              className="primary-button"
              onClick={() => dispatch(fetchProducts())}
            >
              <RefreshCw size={16} /> Try again
            </button>
          </div>
        )}

        {status === "succeeded" && products.length === 0 && (
          <div className="message">
            <p>No products found. Try another search or category.</p>
          </div>
        )}

        {status === "succeeded" && products.length > 0 && (
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Home;