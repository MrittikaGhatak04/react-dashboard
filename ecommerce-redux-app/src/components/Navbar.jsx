import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, User, LogOut, Package } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/auth/authSlice";
import { selectCartCount } from "../features/cart/cartSlice";

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const cartCount = useSelector(selectCartCount);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        <ShoppingBag size={24} />
        <span>Vyapar</span>
      </Link>

      <div className="nav-links">
        <Link to="/">Shop</Link>
        {user && <Link to="/orders"><Package size={17} /> Orders</Link>}
        <Link to="/cart" className="cart-link">
          <ShoppingBag size={18} />
          Cart <span className="cart-count">{cartCount}</span>
        </Link>

        {user ? (
          <button className="nav-button" onClick={handleLogout}>
            <LogOut size={17} /> Logout
          </button>
        ) : (
          <Link to="/login" className="login-link">
            <User size={17} /> Login
          </Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;