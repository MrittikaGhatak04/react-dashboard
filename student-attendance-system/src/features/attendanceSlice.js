import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { mockApi } from "../app/mockApi";

export const fetchAttendance = createAsyncThunk(
  "attendance/fetchAttendance",
  () => mockApi.getAttendance()
);

export const saveAttendance = createAsyncThunk(
  "attendance/saveAttendance",
  (records) => mockApi.saveAttendance(records)
);

const attendanceSlice = createSlice({
  name: "attendance",
  initialState: {
    items: [],
    loading: false,
    error: null,
    success: null,
  },
  reducers: {
    clearAttendanceMessages(state) {
      state.error = null;
      state.success = null;
    },
    setAttendanceFromStorage(state, action) {
      state.items = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAttendance.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAttendance.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchAttendance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(saveAttendance.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = null;
      })
      .addCase(saveAttendance.fulfilled, (state, action) => {
        state.loading = false;

        action.payload.forEach((record) => {
          const index = state.items.findIndex(
            (item) =>
              item.studentId === record.studentId &&
              item.subjectId === record.subjectId &&
              item.date === record.date
          );

          if (index >= 0) {
            state.items[index] = record;
          } else {
            state.items.push(record);
          }
        });

        state.success = "Attendance saved successfully.";
      })
      .addCase(saveAttendance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { clearAttendanceMessages, setAttendanceFromStorage } =
  attendanceSlice.actions;

export default attendanceSlice.reducer;