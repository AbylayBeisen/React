import { Link } from "react-router-dom";

export function AboutPage() {
  return (
    <section className="page about-page">
      <div className="card">
        <h1>About MentorHub</h1>
        <p>
          MentorHub connects university students with experienced peer and senior mentors across
          faculties. Students can request guidance on coursework, projects, or career prep, while
          program leads coordinate mentor workloads.
        </p>
      </div>

      <div className="grid-2">
        <article className="card">
          <h2>For Students & Mentors</h2>
          <p>
            Search mentors by subject, meeting format, and schedule, save your top picks, and
            manage your mentorship requests anytime.
          </p>
          <Link to="/mentors" className="btn btn-primary">
            Explore Mentors
          </Link>
        </article>

        <article className="card">
          <h2>For Head & Vice-Head Mentors</h2>
          <p>
            Match incoming student requests with available mentors, keep team workloads balanced,
            and track faculty activity.
          </p>
          <Link to="/leadership" className="btn btn-secondary">
            Open Head Console
          </Link>
        </article>
      </div>
    </section>
  );
}