import { Link } from "react-router-dom";

export function OfflinePage() {
  const isOnline = typeof navigator !== "undefined" ? navigator.onLine : true;

  return (
    <section className="page offline-page">
      <div className="card empty-box">
        <h1>{isOnline ? "Connection Restored" : "You Are Currently Offline"}</h1>
        <p>
          MentorHub caches previously visited screens and your stored mentorship records so you can
          continue reviewing mentors and requests without an active network connection.
        </p>
        <div className="hero-actions">
          <Link to="/mentors" className="btn btn-primary">
            Open Cached Mentors
          </Link>
          <Link to="/" className="btn btn-secondary">
            Return Home
          </Link>
        </div>
      </div>
    </section>
  );
}