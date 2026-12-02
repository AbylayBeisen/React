import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchRequestsThunk, clearFeedback } from "../store/requestsSlice";
import { selectRequestsState } from "../store/selectors";
import { useMentorshipActions } from "../hooks/useMentorshipActions";
import { RequestForm } from "../components/RequestForm";
import { Loader } from "../components/Loader";
import { ErrorBanner } from "../components/ErrorBanner";

export function RequestsPage() {
  const dispatch = useDispatch();
  const { items, status, actionStatus, error, lastFeedback } = useSelector(selectRequestsState);
  const { createRequest, updateRequest, deleteRequest } = useMentorshipActions();
  const [editingItem, setEditingItem] = useState(null);
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchRequestsThunk());
    }
  }, [dispatch, status]);

  useEffect(() => {
    return () => {
      dispatch(clearFeedback());
    };
  }, [dispatch]);

  const handleCreateOrUpdate = async (formData) => {
    if (editingItem) {
      await updateRequest(editingItem.id, formData);
      setEditingItem(null);
    } else {
      await createRequest(formData);
    }
  };

  const handleToggleCompleted = async (request) => {
    const nextStatus = request.status === "Completed" ? "Pending" : "Completed";
    await updateRequest(request.id, { status: nextStatus });
  };

  const handleDelete = async (requestId) => {
    if (editingItem?.id === requestId) {
      setEditingItem(null);
    }
    await deleteRequest(requestId);
  };

  const visibleRequests = items.filter((item) =>
    statusFilter === "ALL" ? true : item.status === statusFilter
  );

  return (
    <section className="page requests-page">
      <div className="page-header">
        <div>
          <h1>Mentorship Requests</h1>
          <p className="muted">Create, update, complete, or remove mentorship requests</p>
        </div>
        <label className="field inline-field">
          <span>Status</span>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="ALL">All ({items.length})</option>
            <option value="Pending">Pending</option>
            <option value="Assigned">Assigned</option>
            <option value="Completed">Completed</option>
          </select>
        </label>
      </div>

      <ErrorBanner message={error} onRetry={() => dispatch(fetchRequestsThunk())} />

      {lastFeedback && (
        <div className="success-banner" role="status">
          <span>{lastFeedback}</span>
        </div>
      )}

      <RequestForm
        initialValues={editingItem}
        onSubmit={handleCreateOrUpdate}
        onCancel={() => setEditingItem(null)}
        isSubmitting={actionStatus === "loading"}
      />

      {status === "loading" ? (
        <Loader label="Loading requests..." />
      ) : visibleRequests.length === 0 ? (
        <div className="card empty-box">
          <h3>No requests in this view</h3>
          <p>Use the form above to submit a new mentorship request.</p>
        </div>
      ) : (
        <div className="stack-list">
          {visibleRequests.map((req) => (
            <article key={req.id} className="card request-card">
              <div className="card-top">
                <div>
                  <h3>{req.title}</h3>
                  <p className="card-subtitle">
                    {req.faculty} · {req.preferredFormat} · Target: {req.targetDate} · Priority:{" "}
                    {req.priority}
                  </p>
                </div>
                <span className={`badge status-${req.status.toLowerCase()}`}>{req.status}</span>
              </div>

              <p>{req.topic}</p>
              {req.notes && <p className="muted">Notes: {req.notes}</p>}

              <p className="assigned-line">
                {req.assignedMentorName
                  ? `Assigned Mentor: ${req.assignedMentorName}`
                  : "Assigned Mentor: Not assigned yet"}
              </p>

              <div className="card-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditingItem(req)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => handleToggleCompleted(req)}
                >
                  {req.status === "Completed" ? "Reopen" : "Mark Completed"}
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => handleDelete(req.id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}