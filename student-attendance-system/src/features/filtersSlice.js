import { createSlice } from "@reduxjs/toolkit";
import { loadInitialData } from "../app/mockApi";

const filtersSlice = createSlice({
  name: "filters",
  initialState: loadInitialData().filters,
  reducers: {
    setFilter(state, action) {
      const { key, value } = action.payload;
      state[key] = value;
    },
    resetFilters(state) {
      state.search = "";
      state.department = "All";
      state.semester = "All";
      state.section = "All";
      state.subjectId = "All";
    },
  },
});

export const { setFilter, resetFilters } = filtersSlice.actions;
export default filtersSlice.reducer;