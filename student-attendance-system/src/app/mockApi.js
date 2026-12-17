
const STORAGE_KEY = "student_attendance_system";

const initialData = {
  students: [
    { id: "STU001", name: "Aarav Sharma", rollNo: "101", department: "Computer Science", semester: "1", section: "A" },
    { id: "STU002", name: "Priya Verma", rollNo: "102", department: "Information Technology", semester: "1", section: "A" },
    { id: "STU003", name: "Rahul Gupta", rollNo: "103", department: "Computer Science", semester: "2", section: "A" },
    { id: "STU004", name: "Ananya Singh", rollNo: "104", department: "Electronics", semester: "2", section: "B" },
    { id: "STU005", name: "Arjun Patel", rollNo: "105", department: "Computer Science", semester: "3", section: "A" },
    { id: "STU006", name: "Isha Mehta", rollNo: "106", department: "Information Technology", semester: "3", section: "B" }
  ],
  subjects: [
    { id: "SUB001", name: "Data Structures", code: "CS201", semester: "1" },
    { id: "SUB002", name: "Database Management", code: "CS202", semester: "2" },
    { id: "SUB003", name: "Web Development", code: "CS203", semester: "3" }
  ],
  attendance: [],
  filters: {
    search: "",
    department: "All",
    semester: "All",
    section: "All",
    subjectId: "All",
    selectedDate: new Date().toISOString().slice(0, 10),
    reportStudent: "All",
    reportSubject: "All",
    reportSemester: "All",
    reportStartDate: "",
    reportEndDate: "",
    reportPeriod: "daily",
    threshold: 45
  }
};

export function loadInitialData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...initialData, ...JSON.parse(saved) } : initialData;
  } catch {
    return initialData;
  }
}

export function persistData(state) {
  try {
    const studentState = state.students;

    const students = Array.isArray(studentState)
      ? studentState
      : (studentState.ids || [])
          .map((id) => studentState.entities[id])
          .filter(Boolean);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        students,
        subjects: state.subjects.items,
        attendance: state.attendance.items,
        filters: state.filters
      })
    );
  } catch (error) {
    console.error("Could not save data:", error);
  }
}

const wait = (ms = 350) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const mockApi = {
  async getStudents() {
    await wait();
    return loadInitialData().students;
  },

  async addStudent(student) {
    await wait();

    const data = loadInitialData();

    if (data.students.some((s) => s.rollNo === student.rollNo)) {
      throw new Error("A student with this roll number already exists.");
    }

    return student;
  },

  async updateStudent(student) {
    await wait();
    return student;
  },

  async deleteStudent(id) {
    await wait();
    return id;
  },

  async getSubjects() {
    await wait();
    return loadInitialData().subjects;
  },

  async addSubject(subject) {
    await wait();
    return subject;
  },

  async getAttendance() {
    await wait();
    return loadInitialData().attendance;
  },

  async saveAttendance(records) {
    await wait();
    return records;
  }
};
