import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchCarsThunk } from "../store/carsSlice.js";
import { syncFiltersFromParams } from "../store/filtersSlice.js";
import {
  selectCarsWithGarageFlag,
  selectCarsTotalPages,
  selectCarsStatus,
  selectCarsError,
} from "../store/selectors.js";
import Filter from "../components/Filter.jsx";
import VehicleGrid from "../components/VehicleGrid.jsx";
import Pagination from "../components/Pagination.jsx";

export default function CarList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const searchTerm = searchParams.get("search") || "";
  const filterCategory = searchParams.get("category") || "All";
  const sortBy = searchParams.get("sort") || "default";
  const currentPage = Number(searchParams.get("page")) || 1;

  const cars = useSelector(selectCarsWithGarageFlag);
  const totalPages = useSelector(selectCarsTotalPages);
  const status = useSelector(selectCarsStatus);
  const error = useSelector(selectCarsError);

  const isLoading = status === "loading" || status === "idle";
  const isError = status === "failed";

  useEffect(() => {
    const queryParams = {
      search: searchTerm,
      category: filterCategory,
      sort: sortBy,
      page: currentPage,
    };
    dispatch(syncFiltersFromParams(queryParams));
    dispatch(fetchCarsThunk(queryParams));
  }, [dispatch, searchTerm, filterCategory, sortBy, currentPage]);

  const updateParam = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value && value !== "All" && value !== "default") {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    if (key !== "page") {
      newParams.set("page", 1);
    }
    setSearchParams(newParams);
  };

  return (
    <div>
      <Filter
        searchTerm={searchTerm}
        setSearchTerm={(val) => updateParam("search", val)}
        filterCategory={filterCategory}
        setFilterCategory={(val) => updateParam("category", val)}
        sortBy={sortBy}
        setSortBy={(val) => updateParam("sort", val)}
      />
      {isLoading && (
        <p style={{ color: "#f8fafc", padding: "20px", textAlign: "center" }}>
          Загрузка...
        </p>
      )}
      {isError && (
        <div style={{ color: "#ef4444", padding: "20px", textAlign: "center" }}>
          <p>Ошибка сети: {error}</p>
          <button
            type="button"
            onClick={() =>
              dispatch(
                fetchCarsThunk({
                  search: searchTerm,
                  category: filterCategory,
                  sort: sortBy,
                  page: currentPage,
                })
              )
            }
            style={{
              marginTop: "10px",
              padding: "8px 16px",
              borderRadius: "8px",
              border: "none",
              background: "#3b82f6",
              color: "#fff",
              cursor: "pointer",
            }}
          >
            Повторить
          </button>
        </div>
      )}
      {!isLoading && !isError && cars.length === 0 && (
        <p style={{ color: "#f8fafc", padding: "20px", textAlign: "center" }}>
          Ничего не найдено
        </p>
      )}
      {!isLoading && !isError && (
        <VehicleGrid
          cars={cars}
          onCarClick={(car) => navigate(`/items/${car.id}`)}
        />
      )}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        setCurrentPage={(val) => updateParam("page", val)}
        isLoading={isLoading}
      />
    </div>
  );
}