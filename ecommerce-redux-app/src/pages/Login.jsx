import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { login } from "../features/auth/authSlice";
import { LockKeyhole, ShoppingBag } from "lucide-react";

function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email.includes("@") || password.length < 4) {
      setError("Enter a valid email and a password of at least 4 characters.");
      return;
    }

    dispatch(login({ email, name: email.split("@")[0] }));
    navigate(location.state?.from || "/");
  };

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="login-icon"><ShoppingBag size={28} /></div>
        <span className="eyebrow">WELCOME BACK</span>
        <h1>Sign in to Vyapar</h1>
        <p>Login to continue shopping and manage your orders.</p>

        <label>Email address</label>
        <input
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={4}
        />

        {error && <p className="form-error">{error}</p>}

        <button className="primary-button full-button" type="submit">
          <LockKeyhole size={17} /> Sign in
        </button>

        <small>This is a simulated demo login. Any valid email and password with at least 4 characters will work.</small>
        <Link to="/" className="continue-link">Back to shop</Link>
      </form>
    </main>
  );
}

export default Login;