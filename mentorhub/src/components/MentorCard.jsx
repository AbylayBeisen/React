import { Link } from "react-router-dom";

export function MentorCard({ mentor, onToggleFavorite }) {
  return (
    <article className="card mentor-card">
      <div className="card-top">
        <div>
          <h3 className="card-title">{mentor.fullName}</h3>
          <p className="card-subtitle">
            {mentor.role} · {mentor.faculty} · Year {mentor.course}
          </p>
        </div>
        <span className={`badge status-${mentor.status.toLowerCase()}`}>{mentor.status}</span>
      </div>

      <p className="card-spec">{mentor.specialization}</p>

      <div className="card-meta">
        <span>Rating: {mentor.rating}</span>
        <span>Exp: {mentor.experienceYears}y</span>
        <span>
          Load: {mentor.activeMenteesCount}/{mentor.maxCapacity}
        </span>
        <span>{mentor.format}</span>
        <span>{mentor.language}</span>
      </div>

      <div className="card-actions">
        <Link to={`/mentors/${mentor.id}`} className="btn btn-secondary">
          Details
        </Link>
        {onToggleFavorite && (
          <button
            type="button"
            className={mentor.isFavorite ? "btn btn-primary" : "btn btn-outline"}
            onClick={() => onToggleFavorite(mentor.id)}
          >
            {mentor.isFavorite ? "Saved" : "Save"}
          </button>
        )}
      </div>
    </article>
  );
}