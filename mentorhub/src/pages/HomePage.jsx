import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useMentorshipActions } from "../hooks/useMentorshipActions";

export function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const { role, isLeadership } = useMentorshipActions();

  return (
    <section className="page home-page">
      <div className="hero-card">
        <p className="eyebrow">University Mentorship Platform</p>
        <h1>MentorHub</h1>
        <p className="hero-text">
          Find senior mentors at your university, send mentorship requests, and organize study
          sessions in one place.
        </p>

        <div className="hero-actions">
          <Link to="/mentors" className="btn btn-primary">
            Find a Mentor
          </Link>
          <Link to="/requests" className="btn btn-secondary">
            My Requests
          </Link>
          <Link to="/dashboard" className="btn btn-outline">
            Overview
          </Link>
        </div>
      </div>

      <div className="grid-3">
        <article className="card">
          <h3>Find the Right Mentor</h3>
          <p>
            Browse over 100 student mentors by faculty, specialization, language, and free days.
          </p>
        </article>

        <article className="card">
          <h3>Send & Track Requests</h3>
          <p>
            Describe what you need help with, choose a preferred date, and see when a mentor is
            assigned to you.
          </p>
        </article>

        <article className="card">
          <h3>Your Personal Space</h3>
          <p>
            {isAuthenticated
              ? `Welcome back, ${user?.displayName} (${isLeadership ? role : "Member"}). Your saved mentors and requests are ready.`
              : "Create an account to save mentors you like, track your requests, and manage your sessions."}
          </p>
        </article>
      </div>
    </section>
  );
}