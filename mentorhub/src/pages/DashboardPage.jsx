import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchMentorsThunk } from "../store/mentorsSlice";
import { fetchRequestsThunk } from "../store/requestsSlice";
import { selectDashboardAnalytics, selectMentorsState } from "../store/selectors";
import { Loader } from "../components/Loader";

export function DashboardPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { listStatus } = useSelector(selectMentorsState);
  const analytics = useSelector(selectDashboardAnalytics);

  useEffect(() => {
    dispatch(fetchMentorsThunk({ page: 1, limit: 10 }));
    dispatch(fetchRequestsThunk());
  }, [dispatch]);

  if (listStatus === "loading" && analytics.metrics.totalMentors === 0) {
    return <Loader label="Calculating analytics..." />;
  }

  return (
    <section className="page dashboard-page">
      <div className="page-header">
        <div>
          <h1>Mentorship Analytics Dashboard</h1>
          <p className="muted">Click any breakdown row to open filtered directory records</p>
        </div>
      </div>

      <div className="metrics-grid">
        <article className="card metric-card">
          <span className="metric-label">Total Mentors</span>
          <strong className="metric-value">{analytics.metrics.totalMentors}</strong>
        </article>

        <article className="card metric-card">
          <span className="metric-label">Capacity Utilization</span>
          <strong className="metric-value">{analytics.metrics.utilizationRate}%</strong>
        </article>

        <article className="card metric-card">
          <span className="metric-label">Open Requests</span>
          <strong className="metric-value">{analytics.metrics.openRequestsCount}</strong>
        </article>

        <article className="card metric-card">
          <span className="metric-label">Assigned Requests</span>
          <strong className="metric-value">{analytics.metrics.assignedRequestsCount}</strong>
        </article>

        <article className="card metric-card">
          <span className="metric-label">Average Rating</span>
          <strong className="metric-value">{analytics.metrics.averageRating}</strong>
        </article>

        <article className="card metric-card">
          <span className="metric-label">Assignments Logged</span>
          <strong className="metric-value">{analytics.metrics.assignmentsLogCount}</strong>
        </article>
      </div>

      <div className="grid-2">
        <article className="card">
          <h2>Mentors & Load by Faculty</h2>
          <div className="breakdown-list">
            {analytics.facultyBreakdown.map((row) => (
              <button
                key={row.faculty}
                type="button"
                className="breakdown-row"
                onClick={() => navigate(`/mentors?faculty=${encodeURIComponent(row.faculty)}`)}
              >
                <span>
                  <strong>{row.faculty}</strong> ({row.mentorsCount} mentors)
                </span>
                <span>
                  {row.activeMentees}/{row.capacity} slots
                </span>
              </button>
            ))}
          </div>
        </article>

        <article className="card">
          <h2>Mentor Availability Breakdown</h2>
          <div className="breakdown-list">
            {analytics.mentorStatusBreakdown.map((row) => (
              <button
                key={row.status}
                type="button"
                className="breakdown-row"
                onClick={() => navigate(`/mentors?status=${encodeURIComponent(row.status)}`)}
              >
                <span>
                  <strong>{row.status}</strong>
                </span>
                <span>{row.count} mentors</span>
              </button>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}