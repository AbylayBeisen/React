import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const GARAGE_STORAGE_KEY = "garage_favorites";

const loadGarageFromStorage = () => {
  try {
    const raw = localStorage.getItem(GARAGE_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveGarageToStorage = (cars) => {
  try {
    localStorage.setItem(GARAGE_STORAGE_KEY, JSON.stringify(cars));
  } catch {
  }
};

export const toggleGarageCarThunk = createAsyncThunk(
  "garage/toggleCar",
  async (car, { getState, rejectWithValue }) => {
    try {
      if (!car || car.id === undefined) {
        throw new Error("Некорректные данные автомобиля");
      }
      const currentCars = getState().garage.cars;
      const exists = currentCars.some((item) => String(item.id) === String(car.id));
      const nextCars = exists
        ? currentCars.filter((item) => String(item.id) !== String(car.id))
        : [...currentCars, car];

      saveGarageToStorage(nextCars);
      return { cars: nextCars, added: !exists };
    } catch (error) {
      return rejectWithValue(error.message || "Не удалось обновить гараж");
    }
  }
);

export const removeGarageCarThunk = createAsyncThunk(
  "garage/removeCar",
  async (carId, { getState, rejectWithValue }) => {
    try {
      const currentCars = getState().garage.cars;
      const nextCars = currentCars.filter((item) => String(item.id) !== String(carId));
      saveGarageToStorage(nextCars);
      return nextCars;
    } catch (error) {
      return rejectWithValue(error.message || "Не удалось удалить автомобиль из гаража");
    }
  }
);

const initialState = {
  cars: loadGarageFromStorage(),
  status: "idle",
  error: null,
};

const garageSlice = createSlice({
  name: "garage",
  initialState,
  reducers: {
    clearGarage(state) {
      state.cars = [];
      saveGarageToStorage([]);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(toggleGarageCarThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(toggleGarageCarThunk.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.cars = action.payload.cars;
      })
      .addCase(toggleGarageCarThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message;
      })
      .addCase(removeGarageCarThunk.fulfilled, (state, action) => {
        state.cars = action.payload;
      });
  },
});

export const { clearGarage } = garageSlice.actions;
export default garageSlice.reducer;