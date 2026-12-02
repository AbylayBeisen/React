import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  loadUserPersonalizedDataApi,
  saveUserPersonalizedDataApi
} from "../services/mentorHubApi";

export const loadUserSpaceThunk = createAsyncThunk(
  "userSpace/load",
  async (userId, { rejectWithValue }) => {
    try {
      return await loadUserPersonalizedDataApi(userId);
    } catch (error) {
      return rejectWithValue(error.message || "Failed to load user preferences");
    }
  }
);

export const toggleFavoriteMentorThunk = createAsyncThunk(
  "userSpace/toggleFavorite",
  async ({ userId, mentorId }, { getState, rejectWithValue }) => {
    try {
      const current = getState().userSpace;
      const exists = current.favoriteMentorIds.includes(mentorId);
      const nextFavorites = exists
        ? current.favoriteMentorIds.filter((id) => id !== mentorId)
        : [...current.favoriteMentorIds, mentorId];

      return await saveUserPersonalizedDataApi(userId, {
        favoriteMentorIds: nextFavorites,
        role: current.role
      });
    } catch (error) {
      return rejectWithValue(error.message || "Failed to update saved mentors");
    }
  }
);

export const updateUserRoleThunk = createAsyncThunk(
  "userSpace/updateRole",
  async ({ userId, role }, { getState, rejectWithValue }) => {
    try {
      const current = getState().userSpace;
      return await saveUserPersonalizedDataApi(userId, {
        favoriteMentorIds: current.favoriteMentorIds,
        role
      });
    } catch (error) {
      return rejectWithValue(error.message || "Failed to update user role");
    }
  }
);

const userSpaceSlice = createSlice({
  name: "userSpace",
  initialState: {
    favoriteMentorIds: [],
    role: "Mentor / Mentee",
    status: "idle",
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadUserSpaceThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadUserSpaceThunk.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.favoriteMentorIds = action.payload.favoriteMentorIds;
        state.role = action.payload.role;
      })
      .addCase(loadUserSpaceThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message;
      })
      .addCase(toggleFavoriteMentorThunk.fulfilled, (state, action) => {
        state.favoriteMentorIds = action.payload.favoriteMentorIds;
      })
      .addCase(updateUserRoleThunk.fulfilled, (state, action) => {
        state.role = action.payload.role;
      });
  }
});

export default userSpaceSlice.reducer;