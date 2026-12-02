import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../contexts/AuthContext";
import { fetchMentorsThunk } from "../store/mentorsSlice";
import { fetchRequestsThunk } from "../store/requestsSlice";
import { selectFavoriteMentorsList, selectRequestsState } from "../store/selectors";
import { useMentorshipActions } from "../hooks/useMentorshipActions";

export function ProfilePage() {
  const { user, logout } = useAuth();
  const dispatch = useDispatch();
  const favoriteMentors = useSelector(selectFavoriteMentorsList);
  const { items: allRequests } = useSelector(selectRequestsState);
  const { role, changeUserRole, toggleFavoriteMentor } = useMentorshipActions();

  useEffect(() => {
    dispatch(fetchMentorsThunk({ page: 1, limit: 10 }));
    dispatch(fetchRequestsThunk());
  }, [dispatch]);

  const myRequests = allRequests.filter(
    (req) => req.ownerUid === user?.uid || req.ownerUid === "demo-user"
  );

  return (
    <section className="page profile-page">
      <div className="card profile-header">
        <div>
          <h1>{user?.displayName || "Member Profile"}</h1>
          <p className="muted">
            {user?.email} · Account ID: {user?.uid}
          </p>
        </div>

        <div className="profile-controls">
          <label className="field inline-field">
            <span>Workspace Role</span>
            <select value={role} onChange={(e) => changeUserRole(e.target.value)}>
              <option value="Mentor / Mentee">Mentor / Mentee</option>
              <option value="Head Mentor">Head Mentor</option>
              <option value="Vice-Head Mentor">Vice-Head Mentor</option>
            </select>
          </label>
          <button type="button" className="btn btn-secondary" onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      <div className="grid-2">
        <article className="card">
          <h2>Saved Mentors ({favoriteMentors.length})</h2>
          {favoriteMentors.length === 0 ? (
            <p className="muted">
              No saved mentors yet. Browse the <Link to="/mentors">mentors directory</Link> to
              bookmark mentors.
            </p>
          ) : (
            <div className="stack-list">
              {favoriteMentors.map((mentor) => (
                <div key={mentor.id} className="saved-row">
                  <div>
                    <Link to={`/mentors/${mentor.id}`}>
                      <strong>{mentor.fullName}</strong>
                    </Link>
                    <p className="muted">
                      {mentor.faculty} · {mentor.specialization}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => toggleFavoriteMentor(mentor.id)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </article>

        <article className="card">
          <h2>My Mentorship Requests ({myRequests.length})</h2>
          {myRequests.length === 0 ? (
            <p className="muted">
              You have no requests yet. Open <Link to="/requests">Requests</Link> to create one.
            </p>
          ) : (
            <div className="stack-list">
              {myRequests.map((req) => (
                <div key={req.id} className="saved-row">
                  <div>
                    <strong>{req.title}</strong>
                    <p className="muted">
                      {req.status} · {req.targetDate}
                    </p>
                  </div>
                  <Link to="/requests" className="btn btn-secondary">
                    Manage
                  </Link>
                </div>
              ))}
            </div>
          )}
        </article>
      </div>
    </section>
  );
}