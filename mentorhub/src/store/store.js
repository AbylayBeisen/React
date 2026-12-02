import { configureStore } from "@reduxjs/toolkit";
import mentorsReducer from "./mentorsSlice";
import requestsReducer from "./requestsSlice";
import userSpaceReducer from "./userSpaceSlice";

export const store = configureStore({
  reducer: {
    mentors: mentorsReducer,
    requests: requestsReducer,
    userSpace: userSpaceReducer
  }
});

export default store;