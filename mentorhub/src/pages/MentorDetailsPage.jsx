import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchMentorByIdThunk, clearSelectedMentor } from "../store/mentorsSlice";
import { selectMentorsState, selectFavoriteMentorIdsSet } from "../store/selectors";
import { useMentorshipActions } from "../hooks/useMentorshipActions";
import { Loader } from "../components/Loader";
import { ErrorBanner } from "../components/ErrorBanner";

export function MentorDetailsPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { selectedMentor, detailStatus, detailError } = useSelector(selectMentorsState);
  const favSet = useSelector(selectFavoriteMentorIdsSet);
  const { toggleFavoriteMentor } = useMentorshipActions();

  useEffect(() => {
    dispatch(fetchMentorByIdThunk(id));
    return () => {
      dispatch(clearSelectedMentor());
    };
  }, [dispatch, id]);

  if (detailStatus === "loading") {
    return <Loader label="Loading mentor profile..." />;
  }

  if (detailStatus === "failed" || !selectedMentor) {
    return (
      <section className="page">
        <ErrorBanner
          message={detailError || "Mentor profile could not be loaded."}
          onRetry={() => dispatch(fetchMentorByIdThunk(id))}
        />
        <Link to="/mentors" className="btn btn-secondary">
          Back to Mentors
        </Link>
      </section>
    );
  }

  const isFavorite = favSet.has(selectedMentor.id);

  return (
    <section className="page details-page">
      <div className="details-top">
        <Link to="/mentors" className="btn btn-outline">
          Back to Mentors
        </Link>
        <button
          type="button"
          className={isFavorite ? "btn btn-primary" : "btn btn-secondary"}
          onClick={() => toggleFavoriteMentor(selectedMentor.id)}
        >
          {isFavorite ? "Saved in Favorites" : "Save Mentor"}
        </button>
      </div>

      <article className="card details-card">
        <div className="card-top">
          <div>
            <h1>{selectedMentor.fullName}</h1>
            <p className="muted">
              {selectedMentor.role} · {selectedMentor.specialization}
            </p>
          </div>
          <span className={`badge status-${selectedMentor.status.toLowerCase()}`}>
            {selectedMentor.status}
          </span>
        </div>

        <p className="details-bio">{selectedMentor.bio}</p>

        <dl className="details-grid">
          <div>
            <dt>Mentor ID</dt>
            <dd>{selectedMentor.id}</dd>
          </div>
          <div>
            <dt>Faculty</dt>
            <dd>{selectedMentor.faculty}</dd>
          </div>
          <div>
            <dt>Year / Course</dt>
            <dd>Year {selectedMentor.course}</dd>
          </div>
          <div>
            <dt>Cohort</dt>
            <dd>{selectedMentor.cohort}</dd>
          </div>
          <div>
            <dt>Session Format</dt>
            <dd>{selectedMentor.format}</dd>
          </div>
          <div>
            <dt>Language</dt>
            <dd>{selectedMentor.language}</dd>
          </div>
          <div>
            <dt>Rating</dt>
            <dd>{selectedMentor.rating} / 5.0</dd>
          </div>
          <div>
            <dt>Experience</dt>
            <dd>{selectedMentor.experienceYears} years</dd>
          </div>
          <div>
            <dt>Active Load</dt>
            <dd>
              {selectedMentor.activeMenteesCount} / {selectedMentor.maxCapacity} mentees
            </dd>
          </div>
          <div>
            <dt>Weekly Slot Limit</dt>
            <dd>{selectedMentor.hourlySlotLimit} hours</dd>
          </div>
          <div>
            <dt>Location / Channel</dt>
            <dd>{selectedMentor.officeLocation}</dd>
          </div>
          <div>
            <dt>Available Days</dt>
            <dd>{selectedMentor.availableDays.join(", ")}</dd>
          </div>
        </dl>

        <div className="tags-row">
          {selectedMentor.skills.map((skill) => (
            <span key={skill} className="tag">
              {skill}
            </span>
          ))}
        </div>
      </article>
    </section>
  );
}