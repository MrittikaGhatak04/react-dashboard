import { configureStore } from "@reduxjs/toolkit";
import studentsReducer from "../features/studentsSlice";
import attendanceReducer from "../features/attendanceSlice";
import subjectsReducer from "../features/subjectsSlice";
import filtersReducer from "../features/filtersSlice";
import { persistData } from "./mockApi";

const persistenceMiddleware = (store) => (next) => (action) => {
  const result = next(action);

  const shouldPersist =
    action.type.endsWith("/fulfilled") ||
    action.type.startsWith("filters/");

  if (shouldPersist) {
    persistData(store.getState());
  }

  return result;
};

export const store = configureStore({
  reducer: {
    students: studentsReducer,
    attendance: attendanceReducer,
    subjects: subjectsReducer,
    filters: filtersReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(persistenceMiddleware),
});