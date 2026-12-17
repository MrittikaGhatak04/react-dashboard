import { createSelector } from "@reduxjs/toolkit";
import { studentSelectors } from "./studentsSlice";

const selectAllStudents = studentSelectors.selectAll;

export const selectFilteredStudents = createSelector(
  [selectAllStudents, (state) => state.filters],
  (students, filters) =>
    students.filter((student) => {
      const search = filters.search.toLowerCase();

      return (
        (student.name.toLowerCase().includes(search) ||
          student.rollNo.toLowerCase().includes(search)) &&
        (filters.department === "All" ||
          student.department === filters.department) &&
        (filters.semester === "All" ||
          student.semester === filters.semester) &&
        (filters.section === "All" ||
          student.section === filters.section)
      );
    })
);

export const selectClassStudents = createSelector(
  [selectAllStudents, (state) => state.filters],
  (students, filters) =>
    students.filter(
      (student) =>
        (filters.semester === "All" ||
          student.semester === filters.semester) &&
        (filters.section === "All" ||
          student.section === filters.section)
    )
);

export const selectFilteredAttendance = createSelector(
  [
    (state) => state.attendance.items,
    (state) => state.filters,
  ],
  (records, filters) =>
    records.filter((record) => {
      const dateMatches =
        (!filters.reportStartDate ||
          record.date >= filters.reportStartDate) &&
        (!filters.reportEndDate ||
          record.date <= filters.reportEndDate);

      return (
        dateMatches &&
        (filters.reportStudent === "All" ||
          record.studentId === filters.reportStudent) &&
        (filters.reportSubject === "All" ||
          record.subjectId === filters.reportSubject) &&
        (filters.reportSemester === "All" ||
          record.semester === filters.reportSemester)
      );
    })
);

export const selectAttendanceSummary = createSelector(
  [(state) => state.attendance.items],
  (records) => {
    const summary = {
      total: records.length,
      present: 0,
      absent: 0,
      late: 0,
      internship: 0,
      engagement: 0,
    };

    records.forEach((record) => {
      if (record.status === "P") summary.present++;
      if (record.status === "A") summary.absent++;
      if (record.status === "L") summary.late++;
      if (record.status === "PL") summary.internship++;
      if (record.status === "E") summary.engagement++;
    });

    return summary;
  }
);

export const selectStudentPercentages = createSelector(
  [selectAllStudents, (state) => state.attendance.items],
  (students, records) =>
    students.map((student) => {
      const studentRecords = records.filter(
        (record) => record.studentId === student.id
      );

      const eligible = studentRecords.filter(
        (record) => !["PL", "E"].includes(record.status)
      );

      const present = eligible.filter(
        (record) => ["P", "L"].includes(record.status)
      ).length;

      return {
        ...student,
        total: eligible.length,
        present,
        percentage: eligible.length
          ? Math.round((present / eligible.length) * 100)
          : 0,
      };
    })
);

export const selectDailyReport = createSelector(
  [(state) => state.attendance.items],
  (records) => {
    const grouped = {};

    records.forEach((record) => {
      if (!grouped[record.date]) {
        grouped[record.date] = { date: record.date, present: 0, absent: 0 };
      }

      if (record.status === "P" || record.status === "L") {
        grouped[record.date].present++;
      }

      if (record.status === "A") {
        grouped[record.date].absent++;
      }
    });

    return Object.values(grouped).sort((a, b) =>
      a.date.localeCompare(b.date)
    );
  }
);

export const selectMonthlyReport = createSelector(
  [(state) => state.attendance.items],
  (records) => {
    const grouped = {};

    records.forEach((record) => {
      const month = record.date.slice(0, 7);

      if (!grouped[month]) {
        grouped[month] = { month, present: 0, absent: 0 };
      }

      if (record.status === "P" || record.status === "L") {
        grouped[month].present++;
      }

      if (record.status === "A") {
        grouped[month].absent++;
      }
    });

    return Object.values(grouped).sort((a, b) =>
      a.month.localeCompare(b.month)
    );
  }
);