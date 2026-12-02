import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useMentorshipActions } from "../hooks/useMentorshipActions";

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { role, isLeadership } = useMentorshipActions();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          MentorHub
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          <NavLink to="/" end className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Home
          </NavLink>
          <NavLink to="/mentors" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Mentors
          </NavLink>
          <NavLink to="/requests" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Requests
          </NavLink>
          <NavLink to="/leadership" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Head Console
          </NavLink>
          <NavLink to="/dashboard" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Dashboard
          </NavLink>
          <NavLink to="/profile" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Profile
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            About
          </NavLink>
        </nav>

        <div className="nav-auth">
          {isAuthenticated ? (
            <>
              <span className="user-pill">
                {user?.displayName} ({isLeadership ? role : "Member"})
              </span>
              <button type="button" className="btn btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary">
                Login
              </Link>
              <Link to="/signup" className="btn btn-primary">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}