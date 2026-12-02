import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDebounce } from "../hooks/useDebounce";
import { useMentorsQuery } from "../hooks/useMentorsQuery";
import { useMentorshipActions } from "../hooks/useMentorshipActions";
import { MentorFilters } from "../components/MentorFilters";
import { MentorCard } from "../components/MentorCard";
import { Loader } from "../components/Loader";
import { ErrorBanner } from "../components/ErrorBanner";

function parseParams(searchParams) {
  return {
    search: searchParams.get("search") || "",
    faculty: searchParams.get("faculty") || "ALL",
    role: searchParams.get("role") || "ALL",
    format: searchParams.get("format") || "ALL",
    language: searchParams.get("language") || "ALL",
    status: searchParams.get("status") || "ALL",
    availableDay: searchParams.get("availableDay") || "ALL",
    sortBy: searchParams.get("sortBy") || "rating",
    sortOrder: searchParams.get("sortOrder") === "asc" ? "asc" : "desc",
    page: Math.max(1, Number(searchParams.get("page")) || 1),
    limit: [5, 10, 15, 20].includes(Number(searchParams.get("limit")))
      ? Number(searchParams.get("limit"))
      : 10
  };
}

export function MentorsListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const parsed = useMemo(() => parseParams(searchParams), [searchParams]);
  const [searchInput, setSearchInput] = useState(parsed.search);
  const debouncedSearch = useDebounce(searchInput, 350);
  const { toggleFavoriteMentor } = useMentorshipActions();

  useEffect(() => {
    setSearchInput(parsed.search);
  }, [parsed.search]);

  useEffect(() => {
    if (debouncedSearch === parsed.search) {
      return;
    }
    const next = new URLSearchParams(searchParams);
    if (debouncedSearch.trim()) {
      next.set("search", debouncedSearch.trim());
    } else {
      next.delete("search");
    }
    next.set("page", "1");
    setSearchParams(next, { replace: true });
  }, [debouncedSearch, parsed.search, searchParams, setSearchParams]);

  const queryParams = useMemo(
    () => ({
      search: debouncedSearch,
      faculty: parsed.faculty,
      role: parsed.role,
      format: parsed.format,
      language: parsed.language,
      status: parsed.status,
      availableDay: parsed.availableDay,
      sortBy: parsed.sortBy,
      sortOrder: parsed.sortOrder,
      page: parsed.page,
      limit: parsed.limit
    }),
    [
      debouncedSearch,
      parsed.faculty,
      parsed.role,
      parsed.format,
      parsed.language,
      parsed.status,
      parsed.availableDay,
      parsed.sortBy,
      parsed.sortOrder,
      parsed.page,
      parsed.limit
    ]
  );

  const { items, totalItems, totalPages, page, isLoading, error, refetch } =
    useMentorsQuery(queryParams);

  const handleFilterChange = useCallback(
    (field, value) => {
      const next = new URLSearchParams(searchParams);
      if (value === "ALL" || value === "") {
        next.delete(field);
      } else {
        next.set(field, String(value));
      }
      if (field !== "page") {
        next.set("page", "1");
      }
      setSearchParams(next);
    },
    [searchParams, setSearchParams]
  );

  const handlePageChange = useCallback(
    (nextPage) => {
      const clamped = Math.min(Math.max(1, nextPage), totalPages);
      const next = new URLSearchParams(searchParams);
      next.set("page", String(clamped));
      setSearchParams(next);
    },
    [searchParams, setSearchParams, totalPages]
  );

  const handleReset = useCallback(() => {
    setSearchInput("");
    setSearchParams(new URLSearchParams());
  }, [setSearchParams]);

  const handleToggleFavorite = useCallback(
    async (mentorId) => {
      try {
        await toggleFavoriteMentor(mentorId);
      } catch {
      }
    },
    [toggleFavoriteMentor]
  );

  return (
    <section className="page mentors-page">
      <div className="page-header">
        <div>
          <h1>Mentors Directory</h1>
          <p className="muted">Showing {totalItems} matching mentors</p>
        </div>
      </div>

      <MentorFilters
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        filters={parsed}
        onFilterChange={handleFilterChange}
        onReset={handleReset}
      />

      <ErrorBanner message={error} onRetry={refetch} />

      {isLoading ? (
        <Loader label="Loading mentors..." />
      ) : items.length === 0 ? (
        <div className="card empty-box">
          <h3>No mentors match the current filters</h3>
          <p>Try clearing search keywords or resetting filter criteria.</p>
          <button type="button" className="btn btn-primary" onClick={handleReset}>
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid-2">
            {items.map((mentor) => (
              <MentorCard
                key={mentor.id}
                mentor={mentor}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>

          <div className="pagination-bar">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={page <= 1}
              onClick={() => handlePageChange(page - 1)}
            >
              Previous
            </button>
            <span className="pagination-info">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={page >= totalPages}
              onClick={() => handlePageChange(page + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </section>
  );
}