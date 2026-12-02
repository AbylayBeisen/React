import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useAuth } from "../contexts/AuthContext";
import { updateUserRoleThunk } from "../store/userSpaceSlice";
import { ErrorBanner } from "../components/ErrorBanner";

function validateSignup({ displayName, email, password, confirmPassword }) {
  if (displayName.trim().length < 2) {
    return "Name must be at least 2 characters long.";
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return "Please enter a valid email address.";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  if (!/\d/.test(password)) {
    return "Password must contain at least one number.";
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return "Password must contain at least one special character.";
  }
  if (password !== confirmPassword) {
    return "Passwords do not match.";
  }
  return "";
}

export function SignupPage() {
  const { signup, authLoading, authError, clearAuthError } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Mentor / Mentee");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formError, setFormError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearAuthError();
    const message = validateSignup({ displayName, email, password, confirmPassword });
    if (message) {
      setFormError(message);
      return;
    }

    setFormError("");
    try {
      const createdUser = await signup({ displayName, email, password });
      await dispatch(updateUserRoleThunk({ userId: createdUser.uid, role })).unwrap();
      navigate("/profile", { replace: true });
    } catch (err) {
      setFormError(err.message || "Registration failed.");
    }
  };

  return (
    <section className="page auth-page">
      <form className="card auth-card" onSubmit={handleSubmit}>
        <h1>Create Account</h1>
        <p className="muted">
          Password must be 8+ characters with at least 1 number and 1 special character.
        </p>

        <ErrorBanner message={formError || authError} />

        <label className="field">
          <span>Full Name</span>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Your full name"
          />
        </label>

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@kbtu.kz"
          />
        </label>

        <label className="field">
          <span>Workspace Role</span>
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="Mentor / Mentee">Mentor / Mentee</option>
            <option value="Head Mentor">Head Mentor</option>
            <option value="Vice-Head Mentor">Vice-Head Mentor</option>
          </select>
        </label>

        <label className="field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min 8 chars, 1 digit, 1 special char"
          />
        </label>

        <label className="field">
          <span>Confirm Password</span>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat password"
          />
        </label>

        <button type="submit" className="btn btn-primary" disabled={authLoading}>
          {authLoading ? "Creating account..." : "Sign Up"}
        </button>

        <p className="auth-footer">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </section>
  );
}