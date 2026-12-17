import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { mockApi } from "../app/mockApi";

export const fetchSubjects = createAsyncThunk(
  "subjects/fetchSubjects",
  () => mockApi.getSubjects()
);

export const addSubject = createAsyncThunk(
  "subjects/addSubject",
  (subject) => mockApi.addSubject(subject)
);

const subjectsSlice = createSlice({
  name: "subjects",
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    setSubjectsFromStorage(state, action) {
      state.items = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubjects.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSubjects.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchSubjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(addSubject.fulfilled, (state, action) => {
        state.items.push(action.payload);
      });
  },
});

export const { setSubjectsFromStorage } = subjectsSlice.actions;
export default subjectsSlice.reducer;