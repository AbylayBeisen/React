import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <section className="page not-found-page">
      <div className="card empty-box">
        <h1>404 — Page Not Found</h1>
        <p>The page you requested does not exist or has been moved.</p>
        <Link to="/" className="btn btn-primary">
          Back to Home
        </Link>
      </div>
    </section>
  );
}