import { configureStore } from "@reduxjs/toolkit";
import carsReducer from "./carsSlice.js";
import filtersReducer from "./filtersSlice.js";
import garageReducer from "./garageSlice.js";

export const store = configureStore({
  reducer: {
    cars: carsReducer,
    filters: filtersReducer,
    garage: garageReducer,
  },
});

export default store;