import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchCarByIdThunk, clearSelectedCar } from "../store/carsSlice.js";
import { toggleGarageCarThunk } from "../store/garageSlice.js";
import {
  selectSelectedCar,
  selectDetailStatus,
  selectDetailError,
  selectGarageCarIds,
} from "../store/selectors.js";
import VehicleDetails from "../components/VehicleDetails.jsx";

export default function CarDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const car = useSelector(selectSelectedCar);
  const detailStatus = useSelector(selectDetailStatus);
  const error = useSelector(selectDetailError);
  const garageIds = useSelector(selectGarageCarIds);

  const isLoading = detailStatus === "loading" || detailStatus === "idle";
  const isFavorite = car ? garageIds.has(String(car.id)) : false;

  useEffect(() => {
    dispatch(fetchCarByIdThunk(id));
    return () => {
      dispatch(clearSelectedCar());
    };
  }, [dispatch, id]);

  const handleToggleFavorite = () => {
    if (!car) return;
    dispatch(toggleGarageCarThunk(car));
  };

  if (isLoading) {
    return (
      <p style={{ color: "#f8fafc", padding: "20px", textAlign: "center" }}>
        Загрузка...
      </p>
    );
  }
  if (error) {
    return (
      <p style={{ color: "#ef4444", padding: "20px", textAlign: "center" }}>
        Ошибка: {error}
      </p>
    );
  }
  if (!car) {
    return (
      <p style={{ color: "#f8fafc", padding: "20px", textAlign: "center" }}>
        Автомобиль не найден
      </p>
    );
  }

  return (
    <div style={{ position: "relative" }}>
      <div style={{ display: "flex", justifyContent: "center", paddingTop: "20px" }}>
        <button
          type="button"
          onClick={handleToggleFavorite}
          style={{
            padding: "12px 24px",
            background: isFavorite ? "#ef4444" : "#10b981",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "bold",
            fontSize: "1rem",
            boxShadow: "0 4px 6px rgba(0, 0, 0, 0.3)",
          }}
        >
          {isFavorite ? "Удалить из Гаража" : "Добавить в Гараж"}
        </button>
      </div>
      <VehicleDetails car={car} onBack={() => navigate(-1)} />
    </div>
  );
}