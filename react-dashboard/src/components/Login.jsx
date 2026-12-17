import { useState } from "react";
import {
  Visibility,
  VisibilityOff,
  LockOutlined,
  Storefront,
} from "@mui/icons-material";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    if (password.length < 4) {
      setError("Password must contain at least 4 characters.");
      return;
    }

    onLogin(email);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="login-logo">
            <Storefront />
          </div>
          <h2>Vyapar<span>.</span></h2>
        </div>

        <p className="login-eyebrow">ORDER MANAGEMENT SYSTEM</p>
        <h1>Welcome back</h1>
        <p className="login-description">
          Sign in to manage your business dashboard.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Email Address</label>
          <input
            type="email"
            placeholder="admin@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Password</label>
          <div className="password-field">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <VisibilityOff /> : <Visibility />}
            </button>
          </div>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="login-submit">
            <LockOutlined /> Sign In
          </button>
        </form>

        <p className="login-note">
          Demo login: Enter any valid email and a password with at least
          4 characters.
        </p>
      </div>

      <p className="login-footer">
        © 2026 Vyapar Analytics. Made for better business decisions.
      </p>
    </div>
  );
}

export default Login;