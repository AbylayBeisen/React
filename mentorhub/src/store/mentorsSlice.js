import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchMentorsListApi, fetchMentorByIdApi } from "../services/mentorHubApi";

export const fetchMentorsThunk = createAsyncThunk(
  "mentors/fetchList",
  async (queryParams, { rejectWithValue }) => {
    try {
      return await fetchMentorsListApi(queryParams);
    } catch (error) {
      return rejectWithValue(error.message || "Failed to load mentors");
    }
  }
);

export const fetchMentorByIdThunk = createAsyncThunk(
  "mentors/fetchById",
  async (mentorId, { rejectWithValue }) => {
    try {
      return await fetchMentorByIdApi(mentorId);
    } catch (error) {
      return rejectWithValue(error.message || "Failed to load mentor details");
    }
  }
);

const mentorsSlice = createSlice({
  name: "mentors",
  initialState: {
    items: [],
    allSnapshot: [],
    totalItems: 0,
    totalPages: 1,
    page: 1,
    limit: 10,
    listStatus: "idle",
    listError: null,
    latestListRequestId: null,
    selectedMentor: null,
    detailStatus: "idle",
    detailError: null,
    latestDetailRequestId: null
  },
  reducers: {
    clearSelectedMentor(state) {
      state.selectedMentor = null;
      state.detailStatus = "idle";
      state.detailError = null;
    },
    syncMentorAfterAssignment(state, action) {
      const { mentor, allMentors } = action.payload || {};
      if (Array.isArray(allMentors)) {
        state.allSnapshot = allMentors;
      }
      if (mentor) {
        state.items = state.items.map((item) => (item.id === mentor.id ? mentor : item));
        if (state.selectedMentor && state.selectedMentor.id === mentor.id) {
          state.selectedMentor = mentor;
        }
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMentorsThunk.pending, (state, action) => {
        state.listStatus = "loading";
        state.listError = null;
        state.latestListRequestId = action.meta.requestId;
      })
      .addCase(fetchMentorsThunk.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.latestListRequestId) {
          return;
        }
        state.listStatus = "succeeded";
        state.items = action.payload.items;
        state.allSnapshot = action.payload.allSnapshot;
        state.totalItems = action.payload.totalItems;
        state.totalPages = action.payload.totalPages;
        state.page = action.payload.page;
        state.limit = action.payload.limit;
      })
      .addCase(fetchMentorsThunk.rejected, (state, action) => {
        if (action.meta.requestId !== state.latestListRequestId) {
          return;
        }
        state.listStatus = "failed";
        state.listError = action.payload || action.error.message;
      })
      .addCase(fetchMentorByIdThunk.pending, (state, action) => {
        state.detailStatus = "loading";
        state.detailError = null;
        state.selectedMentor = null;
        state.latestDetailRequestId = action.meta.requestId;
      })
      .addCase(fetchMentorByIdThunk.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.latestDetailRequestId) {
          return;
        }
        state.detailStatus = "succeeded";
        state.selectedMentor = action.payload;
      })
      .addCase(fetchMentorByIdThunk.rejected, (state, action) => {
        if (action.meta.requestId !== state.latestDetailRequestId) {
          return;
        }
        state.detailStatus = "failed";
        state.detailError = action.payload || action.error.message;
      });
  }
});

export const { clearSelectedMentor, syncMentorAfterAssignment } = mentorsSlice.actions;
export default mentorsSlice.reducer;