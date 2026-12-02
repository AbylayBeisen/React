import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  search: "",
  category: "All",
  sort: "default",
  page: 1,
  limit: 10,
};

const filtersSlice = createSlice({
  name: "filters",
  initialState,
  reducers: {
    setSearch(state, action) {
      state.search = action.payload;
      state.page = 1;
    },
    setCategory(state, action) {
      state.category = action.payload;
      state.page = 1;
    },
    setSort(state, action) {
      state.sort = action.payload;
      state.page = 1;
    },
    setPage(state, action) {
      state.page = action.payload;
    },
    setLimit(state, action) {
      state.limit = action.payload;
      state.page = 1;
    },
    syncFiltersFromParams(state, action) {
      const { search, category, sort, page, limit } = action.payload || {};
      if (search !== undefined) state.search = search;
      if (category !== undefined) state.category = category;
      if (sort !== undefined) state.sort = sort;
      if (page !== undefined) state.page = Number(page) || 1;
      if (limit !== undefined) state.limit = Number(limit) || 10;
    },
    resetFilters() {
      return initialState;
    },
  },
});

export const {
  setSearch,
  setCategory,
  setSort,
  setPage,
  setLimit,
  syncFiltersFromParams,
  resetFilters,
} = filtersSlice.actions;

export default filtersSlice.reducer;