import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getItemsList,
  getItem,
  createItem,
  updateItem,
  deleteItem,
} from "../services/fakeApi";

export const fetchCarsThunk = createAsyncThunk(
  "cars/fetchCars",
  async (params = {}, { rejectWithValue }) => {
    try {
      const searchParams = new URLSearchParams();
      if (params.search) searchParams.set("search", params.search);
      if (params.category && params.category !== "All") {
        searchParams.set("category", params.category);
      }
      if (params.sort) searchParams.set("sort", params.sort);
      if (params.page) searchParams.set("page", String(params.page));
      if (params.limit) searchParams.set("limit", String(params.limit));

      const response = await getItemsList(searchParams.toString());
      return response;
    } catch (error) {
      return rejectWithValue(error.message || "Ошибка загрузки списка автомобилей");
    }
  }
);

export const fetchCarByIdThunk = createAsyncThunk(
  "cars/fetchCarById",
  async (id, { rejectWithValue }) => {
    try {
      const item = await getItem(id);
      return item;
    } catch (error) {
      return rejectWithValue(error.message || "Ошибка загрузки автомобиля");
    }
  }
);

export const createCarThunk = createAsyncThunk(
  "cars/createCar",
  async (newCarData, { dispatch, getState, rejectWithValue }) => {
    try {
      const { id: _ignoredId, ...payload } = newCarData || {};
      const created = await createItem(payload);
      const { filters } = getState();
      await dispatch(fetchCarsThunk({ ...filters, limit: 100 }));
      return created;
    } catch (error) {
      return rejectWithValue(error.message || "Ошибка добавления автомобиля");
    }
  }
);

export const updateCarThunk = createAsyncThunk(
  "cars/updateCar",
  async ({ id, changes }, { rejectWithValue }) => {
    try {
      const updated = await updateItem(id, changes);
      return updated;
    } catch (error) {
      return rejectWithValue(error.message || "Ошибка обновления автомобиля");
    }
  }
);

export const deleteCarThunk = createAsyncThunk(
  "cars/deleteCar",
  async (id, { rejectWithValue }) => {
    try {
      const result = await deleteItem(id);
      return result;
    } catch (error) {
      return rejectWithValue(error.message || "Ошибка удаления автомобиля");
    }
  }
);

const initialState = {
  items: [],
  total: 0,
  totalPages: 1,
  selectedCar: null,
  latestListRequestId: null,
  latestDetailRequestId: null,
  status: "idle",
  detailStatus: "idle",
  mutationStatus: "idle",
  error: null,
  detailError: null,
  mutationError: null,
};

const carsSlice = createSlice({
  name: "cars",
  initialState,
  reducers: {
    clearSelectedCar(state) {
      state.selectedCar = null;
      state.detailError = null;
      state.detailStatus = "idle";
    },
    clearCarsErrors(state) {
      state.error = null;
      state.detailError = null;
      state.mutationError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCarsThunk.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.latestListRequestId = action.meta.requestId;
      })
      .addCase(fetchCarsThunk.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.latestListRequestId) return;
        state.status = "succeeded";
        state.items = action.payload.data || [];
        state.total = action.payload.total ?? 0;
        state.totalPages = action.payload.totalPages ?? 1;
      })
      .addCase(fetchCarsThunk.rejected, (state, action) => {
        if (action.meta.requestId !== state.latestListRequestId) return;
        state.status = "failed";
        state.error = action.payload || action.error.message;
      })
      .addCase(fetchCarByIdThunk.pending, (state, action) => {
        state.detailStatus = "loading";
        state.detailError = null;
        state.latestDetailRequestId = action.meta.requestId;
      })
      .addCase(fetchCarByIdThunk.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.latestDetailRequestId) return;
        state.detailStatus = "succeeded";
        state.selectedCar = action.payload;
      })
      .addCase(fetchCarByIdThunk.rejected, (state, action) => {
        if (action.meta.requestId !== state.latestDetailRequestId) return;
        state.detailStatus = "failed";
        state.detailError = action.payload || action.error.message;
      })
      .addCase(createCarThunk.pending, (state) => {
        state.mutationStatus = "loading";
        state.mutationError = null;
      })
      .addCase(createCarThunk.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        const exists = state.items.some((item) => item.id === action.payload.id);
        if (!exists) {
          state.items.unshift(action.payload);
          state.total += 1;
        }
      })
      .addCase(createCarThunk.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.mutationError = action.payload || action.error.message;
      })
      .addCase(updateCarThunk.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        const updated = action.payload;
        state.items = state.items.map((item) =>
          String(item.id) === String(updated.id) ? updated : item
        );
        if (state.selectedCar && String(state.selectedCar.id) === String(updated.id)) {
          state.selectedCar = updated;
        }
      })
      .addCase(deleteCarThunk.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        const deletedId = action.payload.id;
        state.items = state.items.filter((item) => String(item.id) !== String(deletedId));
        state.total = Math.max(0, state.total - 1);
        if (state.selectedCar && String(state.selectedCar.id) === String(deletedId)) {
          state.selectedCar = null;
        }
      });
  },
});

export const { clearSelectedCar, clearCarsErrors } = carsSlice.actions;
export default carsSlice.reducer;