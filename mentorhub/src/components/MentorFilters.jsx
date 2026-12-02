export function MentorFilters({
  searchInput,
  onSearchChange,
  filters,
  onFilterChange,
  onReset
}) {
  return (
    <section className="filters-panel">
      <div className="filters-grid">
        <label className="field">
          <span>Search</span>
          <input
            type="search"
            value={searchInput}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Name, skill, faculty..."
          />
        </label>

        <label className="field">
          <span>Faculty</span>
          <select
            value={filters.faculty}
            onChange={(e) => onFilterChange("faculty", e.target.value)}
          >
            <option value="ALL">All Faculties</option>
            <option value="SITE">SITE</option>
            <option value="BS">BS</option>
            <option value="SEPI">SEPI</option>
            <option value="SCE">SCE</option>
            <option value="KMA">KMA</option>
          </select>
        </label>

        <label className="field">
          <span>Role</span>
          <select
            value={filters.role}
            onChange={(e) => onFilterChange("role", e.target.value)}
          >
            <option value="ALL">All Roles</option>
            <option value="Head Mentor">Head Mentor</option>
            <option value="Vice-Head Mentor">Vice-Head Mentor</option>
            <option value="Senior Mentor">Senior Mentor</option>
            <option value="Peer Mentor">Peer Mentor</option>
          </select>
        </label>

        <label className="field">
          <span>Format</span>
          <select
            value={filters.format}
            onChange={(e) => onFilterChange("format", e.target.value)}
          >
            <option value="ALL">All Formats</option>
            <option value="Online">Online</option>
            <option value="Offline">Offline</option>
            <option value="Hybrid">Hybrid</option>
          </select>
        </label>

        <label className="field">
          <span>Language</span>
          <select
            value={filters.language}
            onChange={(e) => onFilterChange("language", e.target.value)}
          >
            <option value="ALL">All Languages</option>
            <option value="English">English</option>
            <option value="Russian">Russian</option>
            <option value="Kazakh">Kazakh</option>
          </select>
        </label>

        <label className="field">
          <span>Availability</span>
          <select
            value={filters.status}
            onChange={(e) => onFilterChange("status", e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Limited">Limited</option>
            <option value="Full">Full</option>
          </select>
        </label>

        <label className="field">
          <span>Available Day</span>
          <select
            value={filters.availableDay}
            onChange={(e) => onFilterChange("availableDay", e.target.value)}
          >
            <option value="ALL">Any Day</option>
            <option value="Monday">Monday</option>
            <option value="Tuesday">Tuesday</option>
            <option value="Wednesday">Wednesday</option>
            <option value="Thursday">Thursday</option>
            <option value="Friday">Friday</option>
            <option value="Saturday">Saturday</option>
          </select>
        </label>

        <label className="field">
          <span>Sort By</span>
          <select
            value={filters.sortBy}
            onChange={(e) => onFilterChange("sortBy", e.target.value)}
          >
            <option value="rating">Rating</option>
            <option value="experienceYears">Experience</option>
            <option value="activeMenteesCount">Current Load</option>
            <option value="fullName">Name</option>
          </select>
        </label>

        <label className="field">
          <span>Order</span>
          <select
            value={filters.sortOrder}
            onChange={(e) => onFilterChange("sortOrder", e.target.value)}
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </label>

        <label className="field">
          <span>Page Size</span>
          <select
            value={filters.limit}
            onChange={(e) => onFilterChange("limit", Number(e.target.value))}
          >
            <option value={5}>5 per page</option>
            <option value={10}>10 per page</option>
            <option value={15}>15 per page</option>
            <option value={20}>20 per page</option>
          </select>
        </label>
      </div>

      <div className="filters-footer">
        <button type="button" className="btn btn-outline" onClick={onReset}>
          Reset Filters
        </button>
      </div>
    </section>
  );
}