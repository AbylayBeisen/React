import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchMentorsThunk } from "../store/mentorsSlice";
import { fetchRequestsThunk, clearFeedback } from "../store/requestsSlice";
import {
  selectAvailableMentorsForAssignment,
  selectPendingRequests,
  selectRequestsState
} from "../store/selectors";
import { useMentorshipActions } from "../hooks/useMentorshipActions";
import { Loader } from "../components/Loader";
import { ErrorBanner } from "../components/ErrorBanner";

export function LeadershipConsolePage() {
  const dispatch = useDispatch();
  const pendingRequests = useSelector(selectPendingRequests);
  const availableMentors = useSelector(selectAvailableMentorsForAssignment);
  const { assignments, status, actionStatus, error, lastFeedback } =
    useSelector(selectRequestsState);
  const { role, isLeadership, changeUserRole, assignMentor } = useMentorshipActions();

  const [selectedRequestId, setSelectedRequestId] = useState("");
  const [selectedMentorId, setSelectedMentorId] = useState("");
  const [sessionDate, setSessionDate] = useState("2026-12-09");
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    dispatch(fetchRequestsThunk());
    dispatch(fetchMentorsThunk({ page: 1, limit: 10 }));
    return () => {
      dispatch(clearFeedback());
    };
  }, [dispatch]);

  useEffect(() => {
    if (!selectedRequestId && pendingRequests.length > 0) {
      setSelectedRequestId(pendingRequests[0].id);
    }
  }, [pendingRequests, selectedRequestId]);

  useEffect(() => {
    if (!selectedMentorId && availableMentors.length > 0) {
      setSelectedMentorId(availableMentors[0].id);
    }
  }, [availableMentors, selectedMentorId]);

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");

    if (!selectedRequestId || !selectedMentorId) {
      setLocalError("Select both a pending request and an available mentor.");
      return;
    }

    try {
      await assignMentor({
        requestId: selectedRequestId,
        mentorId: selectedMentorId,
        sessionDate
      });
      setSelectedRequestId("");
    } catch (err) {
      setLocalError(err.message || "Assignment failed.");
    }
  };

  if (!isLeadership) {
    return (
      <section className="page leadership-page">
        <div className="card">
          <h1>Head & Vice-Head Console</h1>
          <p>
            Your current workspace role is <strong>{role}</strong>. Switch to Head Mentor or
            Vice-Head Mentor mode to assign mentors and manage faculty capacity.
          </p>
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => changeUserRole("Head Mentor")}
            >
              Switch to Head Mentor
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => changeUserRole("Vice-Head Mentor")}
            >
              Switch to Vice-Head Mentor
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page leadership-page">
      <div className="page-header">
        <div>
          <h1>Head & Vice-Head Console</h1>
          <p className="muted">Active role: {role} · Match open requests with available mentors</p>
        </div>
      </div>

      <ErrorBanner message={localError || error} />

      {lastFeedback && (
        <div className="success-banner" role="status">
          <span>{lastFeedback}</span>
        </div>
      )}

      {status === "loading" ? (
        <Loader label="Loading console data..." />
      ) : (
        <form className="card form-card" onSubmit={handleAssignSubmit}>
          <h2>Assign Mentor to Request</h2>

          <div className="form-grid">
            <label className="field">
              <span>Pending Request ({pendingRequests.length})</span>
              <select
                value={selectedRequestId}
                onChange={(e) => setSelectedRequestId(e.target.value)}
              >
                <option value="">Select pending request...</option>
                {pendingRequests.map((req) => (
                  <option key={req.id} value={req.id}>
                    {req.title} ({req.faculty} · {req.priority})
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Available Mentor ({availableMentors.length})</span>
              <select
                value={selectedMentorId}
                onChange={(e) => setSelectedMentorId(e.target.value)}
              >
                <option value="">Select available mentor...</option>
                {availableMentors.map((mentor) => (
                  <option key={mentor.id} value={mentor.id}>
                    {mentor.fullName} — {mentor.faculty} ({mentor.activeMenteesCount}/
                    {mentor.maxCapacity})
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Confirmed Session Date</span>
              <input
                type="date"
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
              />
            </label>
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={
                actionStatus === "loading" ||
                pendingRequests.length === 0 ||
                availableMentors.length === 0
              }
            >
              {actionStatus === "loading" ? "Assigning..." : "Confirm Assignment"}
            </button>
          </div>
        </form>
      )}

      <div className="card">
        <h2>Recent Assignment Log ({assignments.length})</h2>
        {assignments.length === 0 ? (
          <p className="muted">No assignments recorded in this session yet.</p>
        ) : (
          <div className="stack-list">
            {assignments.map((item) => (
              <div key={item.id} className="log-row">
                <strong>{item.mentorName}</strong> assigned to <span>{item.requestTitle}</span> (
                {item.faculty} · {item.sessionDate})
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}