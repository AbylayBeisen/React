import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchRequestsApi,
  createRequestApi,
  updateRequestApi,
  deleteRequestApi,
  assignMentorToRequestApi
} from "../services/mentorHubApi";
import { syncMentorAfterAssignment } from "./mentorsSlice";

export const fetchRequestsThunk = createAsyncThunk(
  "requests/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchRequestsApi();
    } catch (error) {
      return rejectWithValue(error.message || "Failed to load requests");
    }
  }
);

export const createRequestThunk = createAsyncThunk(
  "requests/create",
  async ({ payload, user }, { rejectWithValue }) => {
    try {
      return await createRequestApi(payload, user);
    } catch (error) {
      return rejectWithValue(error.message || "Failed to create request");
    }
  }
);

export const updateRequestThunk = createAsyncThunk(
  "requests/update",
  async ({ requestId, updates }, { rejectWithValue }) => {
    try {
      return await updateRequestApi(requestId, updates);
    } catch (error) {
      return rejectWithValue(error.message || "Failed to update request");
    }
  }
);

export const deleteRequestThunk = createAsyncThunk(
  "requests/delete",
  async (requestId, { rejectWithValue }) => {
    try {
      return await deleteRequestApi(requestId);
    } catch (error) {
      return rejectWithValue(error.message || "Failed to delete request");
    }
  }
);

export const assignMentorToRequestThunk = createAsyncThunk(
  "requests/assignMentor",
  async ({ requestId, mentorId, sessionDate }, { dispatch, rejectWithValue }) => {
    try {
      const result = await assignMentorToRequestApi({ requestId, mentorId, sessionDate });
      dispatch(
        syncMentorAfterAssignment({
          mentor: result.mentor,
          allMentors: result.allMentors
        })
      );
      return result;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to assign mentor");
    }
  }
);

const requestsSlice = createSlice({
  name: "requests",
  initialState: {
    items: [],
    assignments: [],
    status: "idle",
    actionStatus: "idle",
    error: null,
    lastFeedback: null
  },
  reducers: {
    clearFeedback(state) {
      state.lastFeedback = null;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRequestsThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchRequestsThunk.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload.requests;
        state.assignments = action.payload.assignments;
      })
      .addCase(fetchRequestsThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message;
      })
      .addCase(createRequestThunk.pending, (state) => {
        state.actionStatus = "loading";
        state.error = null;
        state.lastFeedback = null;
      })
      .addCase(createRequestThunk.fulfilled, (state, action) => {
        state.actionStatus = "succeeded";
        state.items.unshift(action.payload);
        state.lastFeedback = `Request "${action.payload.title}" created`;
      })
      .addCase(createRequestThunk.rejected, (state, action) => {
        state.actionStatus = "failed";
        state.error = action.payload || action.error.message;
      })
      .addCase(updateRequestThunk.pending, (state) => {
        state.actionStatus = "loading";
        state.error = null;
        state.lastFeedback = null;
      })
      .addCase(updateRequestThunk.fulfilled, (state, action) => {
        state.actionStatus = "succeeded";
        state.items = state.items.map((item) =>
          item.id === action.payload.id ? action.payload : item
        );
        state.lastFeedback = `Request "${action.payload.title}" updated`;
      })
      .addCase(updateRequestThunk.rejected, (state, action) => {
        state.actionStatus = "failed";
        state.error = action.payload || action.error.message;
      })
      .addCase(deleteRequestThunk.pending, (state) => {
        state.actionStatus = "loading";
        state.error = null;
        state.lastFeedback = null;
      })
      .addCase(deleteRequestThunk.fulfilled, (state, action) => {
        state.actionStatus = "succeeded";
        state.items = state.items.filter((item) => item.id !== action.payload);
        state.lastFeedback = "Request deleted";
      })
      .addCase(deleteRequestThunk.rejected, (state, action) => {
        state.actionStatus = "failed";
        state.error = action.payload || action.error.message;
      })
      .addCase(assignMentorToRequestThunk.pending, (state) => {
        state.actionStatus = "loading";
        state.error = null;
        state.lastFeedback = null;
      })
      .addCase(assignMentorToRequestThunk.fulfilled, (state, action) => {
        state.actionStatus = "succeeded";
        const { request, assignment } = action.payload;
        state.items = state.items.map((item) => (item.id === request.id ? request : item));
        state.assignments.unshift(assignment);
        state.lastFeedback = `Assigned ${request.assignedMentorName} to "${request.title}"`;
      })
      .addCase(assignMentorToRequestThunk.rejected, (state, action) => {
        state.actionStatus = "failed";
        state.error = action.payload || action.error.message;
      });
  }
});

export const { clearFeedback } = requestsSlice.actions;
export default requestsSlice.reducer;