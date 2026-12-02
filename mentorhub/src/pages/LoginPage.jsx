import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { ErrorBanner } from "../components/ErrorBanner";

export function LoginPage() {
  const { login, authLoading, authError, clearAuthError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");

  const redirectTo = location.state?.from?.pathname || "/profile";

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearAuthError();
    setFormError("");

    if (!email.trim() || !password) {
      setFormError("Please enter both email and password.");
      return;
    }

    try {
      await login({ email, password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setFormError(err.message || "Authentication failed.");
    }
  };

  return (
    <section className="page auth-page">
      <form className="card auth-card" onSubmit={handleSubmit}>
        <h1>Sign In</h1>
        <p className="muted">Access your MentorHub profile, saved mentors, and requests.</p>

        <ErrorBanner message={formError || authError} />

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@kbtu.kz"
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
          />
        </label>

        <button type="submit" className="btn btn-primary" disabled={authLoading}>
          {authLoading ? "Signing in..." : "Sign In"}
        </button>

        <p className="auth-footer">
          No account yet? <Link to="/signup">Create one</Link>
        </p>
      </form>
    </section>
  );
}