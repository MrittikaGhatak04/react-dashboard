import { createAsyncThunk, createEntityAdapter, createSlice } from "@reduxjs/toolkit";
import { mockApi } from "../app/mockApi";

const studentsAdapter = createEntityAdapter({
  selectId: (student) => student.id,
  sortComparer: (a, b) => a.name.localeCompare(b.name),
});

export const fetchStudents = createAsyncThunk(
  "students/fetchStudents",
  () => mockApi.getStudents()
);

export const addStudent = createAsyncThunk(
  "students/addStudent",
  (student) => mockApi.addStudent(student)
);

export const updateStudent = createAsyncThunk(
  "students/updateStudent",
  (student) => mockApi.updateStudent(student)
);

export const deleteStudent = createAsyncThunk(
  "students/deleteStudent",
  (id) => mockApi.deleteStudent(id)
);

const studentsSlice = createSlice({
  name: "students",
  initialState: studentsAdapter.getInitialState({
    loading: false,
    error: null,
    success: null,
  }),
  reducers: {
    clearStudentMessages(state) {
      state.error = null;
      state.success = null;
    },
    setStudentsFromStorage(state, action) {
      studentsAdapter.setAll(state, action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStudents.fulfilled, (state, action) => {
        state.loading = false;
        studentsAdapter.setAll(state, action.payload);
      })
      .addCase(fetchStudents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(addStudent.fulfilled, (state, action) => {
        studentsAdapter.addOne(state, action.payload);
        state.success = "Student added successfully.";
        state.error = null;
      })
      .addCase(addStudent.rejected, (state, action) => {
        state.error = action.error.message;
        state.success = null;
      })
      .addCase(updateStudent.fulfilled, (state, action) => {
        studentsAdapter.upsertOne(state, action.payload);
        state.success = "Student updated successfully.";
      })
      .addCase(deleteStudent.fulfilled, (state, action) => {
        studentsAdapter.removeOne(state, action.payload);
        state.success = "Student deleted successfully.";
      });
  },
});

export const { clearStudentMessages, setStudentsFromStorage } =
  studentsSlice.actions;

export const studentSelectors = studentsAdapter.getSelectors(
  (state) => state.students
);

export default studentsSlice.reducer;