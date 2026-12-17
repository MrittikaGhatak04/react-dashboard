import "./App.css";
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Users,
  CalendarCheck,
  ClipboardList,
  LayoutDashboard,
  Plus,
  Search,
  Download,
  Trash2,
  Pencil,
  BookOpen,
  RefreshCw,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import { fetchStudents, addStudent, updateStudent, deleteStudent, studentSelectors, clearStudentMessages } from "./features/studentsSlice";
import { fetchSubjects, addSubject } from "./features/subjectsSlice";
import { fetchAttendance, saveAttendance, clearAttendanceMessages } from "./features/attendanceSlice";
import { setFilter, resetFilters } from "./features/filtersSlice";
import {
  selectFilteredStudents,
  selectClassStudents,
  selectAttendanceSummary,
  selectStudentPercentages,
  selectFilteredAttendance,
  selectDailyReport,
  selectMonthlyReport,
} from "./features/selectors";

const STATUS_OPTIONS = [
  { value: "P", label: "Present" },
  { value: "A", label: "Absent" },
  { value: "L", label: "Late" },
  { value: "PL", label: "Internship Placed" },
  { value: "E", label: "Official Engagement" },
];

const STATUS_LABELS = {
  P: "Present",
  A: "Absent",
  PL: "Internship",
  E: "Official",
  L: "Late",
};

const COLORS = ["#b58b65", "#eeeeee", "#78583e", "#a6a6a6"];

function App() {
  const dispatch = useDispatch();

  const students = useSelector(selectFilteredStudents);
  const allStudents = useSelector(studentSelectors.selectAll);
  const classStudents = useSelector(selectClassStudents);
  const subjects = useSelector((state) => state.subjects.items);
  const attendance = useSelector((state) => state.attendance.items);
  const summary = useSelector(selectAttendanceSummary);
  const percentages = useSelector(selectStudentPercentages);
  const reportRecords = useSelector(selectFilteredAttendance);
  const dailyReport = useSelector(selectDailyReport);
  const monthlyReport = useSelector(selectMonthlyReport);

  const filters = useSelector((state) => state.filters);
  const studentLoading = useSelector((state) => state.students.loading);
  const attendanceLoading = useSelector((state) => state.attendance.loading);
  const studentError = useSelector((state) => state.students.error);
  const studentSuccess = useSelector((state) => state.students.success);
  const attendanceError = useSelector((state) => state.attendance.error);
  const attendanceSuccess = useSelector((state) => state.attendance.success);

  const [activeTab, setActiveTab] = useState("Dashboard");
  const [studentFormOpen, setStudentFormOpen] = useState(false);
  const [subjectFormOpen, setSubjectFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [studentForm, setStudentForm] = useState({
    name: "",
    rollNo: "",
    department: "Computer Science",
    semester: "5",
    section: "A",
  });
  const [subjectForm, setSubjectForm] = useState({
    name: "",
    code: "",
    semester: "5",
  });
  const [draftAttendance, setDraftAttendance] = useState({});

  useEffect(() => {
    dispatch(fetchStudents());
    dispatch(fetchSubjects());
    dispatch(fetchAttendance());
  }, [dispatch]);

  useEffect(() => {
    const draft = {};
    classStudents.forEach((student) => {
      const existing = attendance.find(
        (record) =>
          record.studentId === student.id &&
          record.subjectId === filters.subjectId &&
          record.date === filters.selectedDate
      );
      draft[student.id] = existing?.status || "P";
    });
    setDraftAttendance(draft);
  }, [classStudents, attendance, filters.subjectId, filters.selectedDate]);

  const chartData = useMemo(
    () => [
      { name: "Present", value: summary.present },
      { name: "Absent", value: summary.absent },
      { name: "Internship", value: summary.internship },
      { name: "Official", value: summary.engagement },
    ],
    [summary]
  );

  const set = (key, value) => dispatch(setFilter({ key, value }));

  const openAddStudent = () => {
    setEditingStudent(null);
    setStudentForm({
      name: "",
      rollNo: "",
      department: "Computer Science",
      semester: "5",
      section: "A",
    });
    setStudentFormOpen(true);
    dispatch(clearStudentMessages());
  };

  const openEditStudent = (student) => {
    setEditingStudent(student);
    setStudentForm({
      name: student.name,
      rollNo: student.rollNo,
      department: student.department,
      semester: student.semester,
      section: student.section,
    });
    setStudentFormOpen(true);
    dispatch(clearStudentMessages());
  };

  const submitStudent = async (event) => {
    event.preventDefault();

    const payload = {
      ...studentForm,
      id: editingStudent?.id || `STU${Date.now()}`,
    };

    try {
      if (editingStudent) {
        await dispatch(updateStudent(payload)).unwrap();
      } else {
        await dispatch(addStudent(payload)).unwrap();
      }
      setStudentFormOpen(false);
    } catch {
      // Error is displayed from Redux state.
    }
  };

  const submitSubject = async (event) => {
    event.preventDefault();

    await dispatch(
      addSubject({
        ...subjectForm,
        id: `SUB${Date.now()}`,
      })
    );

    setSubjectFormOpen(false);
    setSubjectForm({ name: "", code: "", semester: "5" });
  };

  const submitAttendance = async () => {
    if (filters.subjectId === "All") {
      alert("Please select a subject first.");
      return;
    }

    const records = classStudents.map((student) => ({
      id: `ATT-${student.id}-${filters.subjectId}-${filters.selectedDate}`,
      studentId: student.id,
      studentName: student.name,
      rollNo: student.rollNo,
      subjectId: filters.subjectId,
      subjectName:
        subjects.find((subject) => subject.id === filters.subjectId)?.name ||
        "Subject",
      semester: student.semester,
      date: filters.selectedDate,
      status: draftAttendance[student.id] || "P",
    }));

    await dispatch(saveAttendance(records));
  };

  const exportCSV = () => {
    const rows = [
      ["Student", "Roll Number", "Subject", "Semester", "Date", "Status"],
      ...reportRecords.map((record) => [
        record.studentName,
        record.rollNo,
        record.subjectName,
        record.semester,
        record.date,
        STATUS_LABELS[record.status],
      ]),
    ];

    const csv = rows
      .map((row) =>
        row.map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "attendance-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const lowAttendance = percentages.filter(
    (student) => student.total > 0 && student.percentage < filters.threshold
  );

  const navItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Students", icon: Users },
    { name: "Mark Attendance", icon: CalendarCheck },
    { name: "Reports", icon: ClipboardList },
    { name: "Subjects", icon: BookOpen },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">A</div>
          <div>
            <h2>Attendly</h2>
            <span>STUDENT MANAGEMENT</span>
          </div>
        </div>

        <div className="side-label">WORKSPACE</div>
        <nav>
          {navItems.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-link ${activeTab === name ? "active" : ""}`}
              onClick={() => setActiveTab(name)}
            >
              <Icon size={18} />
              {name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-avatar">AD</div>
          <div>
            <strong>Admin User</strong>
            <span>Administrator</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">ACADEMIC MANAGEMENT / 2026</p>
            <h1>{activeTab}</h1>
          </div>
          <div className="topbar-right">
            <span className="live-dot" />
            <span>Local data storage active</span>
          </div>
        </header>

        {activeTab === "Dashboard" && (
          <section className="page-section">
            <div className="welcome-row">
              <div>
                <h2>Attendance overview</h2>
                <p>Monitor student participation and class performance.</p>
              </div>
              <button className="button primary" onClick={() => setActiveTab("Mark Attendance")}>
                <Plus size={17} /> Mark attendance
              </button>
            </div>

            <div className="stats-grid">
              <StatCard icon={Users} label="Total students" value={allStudents.length} />
              <StatCard icon={CalendarCheck} label="Attendance records" value={summary.total} />
              <StatCard icon={ClipboardList} label="Present records" value={summary.present} />
              <StatCard icon={BookOpen} label="Subjects" value={subjects.length} />
            </div>

            <div className="dashboard-grid">
              <div className="panel chart-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Attendance distribution</h3>
                    <p>Summary across all saved records</p>
                  </div>
                </div>
                {summary.total === 0 ? (
                  <EmptyState text="No attendance records yet. Mark attendance to see your chart." />
                ) : (
                  <div className="chart-wrap">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData.filter((item) => item.value > 0)}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={65}
                          outerRadius={100}
                          paddingAngle={4}
                        >
                          {chartData.map((entry, index) => (
                            <Cell key={entry.name} fill={COLORS[index]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Attendance summary</h3>
                    <p>All recorded attendance statuses</p>
                  </div>
                </div>
                <div className="summary-list">
                  {[
                    ["Present", summary.present],
                    ["Absent", summary.absent],
                    ["Internship placed", summary.internship],
                    ["Official engagement", summary.engagement],
                    ["Late", summary.late],
                  ].map(([label, value]) => (
                    <div className="summary-line" key={label}>
                      <span>{label}</span>
                      <strong>{value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Students below attendance threshold</h3>
                  <p>Students with attendance below your selected percentage</p>
                </div>
                <select
                  value={filters.threshold}
                  onChange={(e) => set("threshold", Number(e.target.value))}
                  className="small-select"
                >
                  <option value="45">45% threshold</option>
                  <option value="60">60% threshold</option>
                  <option value="75">75% threshold</option>
                  <option value="80">80% threshold</option>
                </select>
              </div>
              {lowAttendance.length === 0 ? (
                <EmptyState text="No students are below the selected threshold." />
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Roll number</th>
                        <th>Attendance</th>
                        <th>Records</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lowAttendance.map((student) => (
                        <tr key={student.id}>
                          <td>{student.name}</td>
                          <td>{student.rollNo}</td>
                          <td><span className="percentage danger">{student.percentage}%</span></td>
                          <td>{student.total}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}

        {activeTab === "Students" && (
          <section className="page-section">
            <div className="welcome-row">
              <div>
                <h2>Student directory</h2>
                <p>Add, update, search, and manage student records.</p>
              </div>
              <button className="button primary" onClick={openAddStudent}>
                <Plus size={17} /> Add student
              </button>
            </div>

            <div className="filter-bar">
              <div className="search-box">
                <Search size={17} />
                <input
                  placeholder="Search name or roll number..."
                  value={filters.search}
                  onChange={(e) => set("search", e.target.value)}
                />
              </div>
              <select value={filters.department} onChange={(e) => set("department", e.target.value)}>
                <option>All</option>
                <option>Computer Science</option>
                <option>Information Technology</option>
                <option>Electronics</option>
                <option>Mechanical</option>
              </select>
              <select value={filters.semester} onChange={(e) => set("semester", e.target.value)}>
                <option value="All">All semesters</option>
                {["1", "2", "3", "4", "5", "6", "7", "8"].map((n) => <option key={n} value={n}>Semester {n}</option>)}
              </select>
              <select value={filters.section} onChange={(e) => set("section", e.target.value)}>
                <option value="All">All sections</option>
                <option value="A">Section A</option>
                <option value="B">Section B</option>
                <option value="C">Section C</option>
              </select>
              <button className="button subtle" onClick={() => dispatch(resetFilters())}>
                <RefreshCw size={15} /> Reset
              </button>
            </div>

            {studentError && <div className="notice error">{studentError}</div>}
            {studentSuccess && <div className="notice success">{studentSuccess}</div>}

            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>All students</h3>
                  <p>{students.length} students found</p>
                </div>
              </div>
              {studentLoading ? (
                <EmptyState text="Loading students..." />
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Roll number</th>
                        <th>Department</th>
                        <th>Semester</th>
                        <th>Section</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((student) => (
                        <tr key={student.id}>
                          <td><strong>{student.name}</strong></td>
                          <td>{student.rollNo}</td>
                          <td>{student.department}</td>
                          <td>{student.semester}</td>
                          <td>{student.section}</td>
                          <td>
                            <div className="action-buttons">
                              <button className="icon-button" title="Edit" onClick={() => openEditStudent(student)}>
                                <Pencil size={16} />
                              </button>
                              <button
                                className="icon-button danger-icon"
                                title="Delete"
                                onClick={() => {
                                  if (confirm(`Delete ${student.name}?`)) {
                                    dispatch(deleteStudent(student.id));
                                  }
                                }}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {students.length === 0 && <EmptyState text="No students match your filters." />}
                </div>
              )}
            </div>
          </section>
        )}

        {activeTab === "Mark Attendance" && (
          <section className="page-section">
            <div className="welcome-row">
              <div>
                <h2>Daily attendance</h2>
                <p>Choose a class, subject, and date, then record each student's status.</p>
              </div>
              <button className="button primary" onClick={submitAttendance} disabled={attendanceLoading}>
                <CalendarCheck size={17} /> {attendanceLoading ? "Saving..." : "Save attendance"}
              </button>
            </div>

            <div className="filter-bar attendance-filters">
              <label>
                <span>Subject</span>
                <select value={filters.subjectId} onChange={(e) => set("subjectId", e.target.value)}>
                  <option value="All">Select subject</option>
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>{subject.name} · Sem {subject.semester}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Semester</span>
                <select value={filters.semester} onChange={(e) => set("semester", e.target.value)}>
                  <option value="All">All semesters</option>
                  {["1", "2", "3", "4", "5", "6", "7", "8"].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <label>
                <span>Section</span>
                <select value={filters.section} onChange={(e) => set("section", e.target.value)}>
                  <option value="All">All sections</option>
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                </select>
              </label>
              <label>
                <span>Date</span>
                <input type="date" value={filters.selectedDate} onChange={(e) => set("selectedDate", e.target.value)} />
              </label>
            </div>

            {attendanceError && <div className="notice error">{attendanceError}</div>}
            {attendanceSuccess && <div className="notice success">{attendanceSuccess}</div>}

            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Class register</h3>
                  <p>{classStudents.length} students in the selected class</p>
                </div>
                <span className="muted-text">{filters.selectedDate}</span>
              </div>

              {filters.subjectId === "All" ? (
                <EmptyState text="Select a subject to start marking attendance." />
              ) : classStudents.length === 0 ? (
                <EmptyState text="No students found for this semester and section." />
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Roll number</th>
                        <th>Attendance status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {classStudents.map((student) => (
                        <tr key={student.id}>
                          <td><strong>{student.name}</strong></td>
                          <td>{student.rollNo}</td>
                          <td>
                            <select
                              className="status-select"
                              value={draftAttendance[student.id] || "P"}
                              onChange={(e) =>
                                setDraftAttendance((prev) => ({
                                  ...prev,
                                  [student.id]: e.target.value,
                                }))
                              }
                            >
                              {STATUS_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <p className="helper-text">Saving the same student, subject, and date again updates the existing record instead of creating a duplicate.</p>
          </section>
        )}

        {activeTab === "Reports" && (
          <section className="page-section">
            <div className="welcome-row">
              <div>
                <h2>Attendance reports</h2>
                <p>Review daily and monthly records, filter data, and export CSV reports.</p>
              </div>
              <button className="button primary" onClick={exportCSV}>
                <Download size={17} /> Export CSV
              </button>
            </div>

            <div className="filter-bar report-filters">
              <label>
                <span>Student</span>
                <select value={filters.reportStudent} onChange={(e) => set("reportStudent", e.target.value)}>
                  <option value="All">All students</option>
                  {allStudents.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}
                </select>
              </label>
              <label>
                <span>Subject</span>
                <select value={filters.reportSubject} onChange={(e) => set("reportSubject", e.target.value)}>
                  <option value="All">All subjects</option>
                  {subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
                </select>
              </label>
              <label>
                <span>Semester</span>
                <select value={filters.reportSemester} onChange={(e) => set("reportSemester", e.target.value)}>
                  <option value="All">All semesters</option>
                  {["1", "2", "3", "4", "5", "6", "7", "8"].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <label>
                <span>From date</span>
                <input type="date" value={filters.reportStartDate} onChange={(e) => set("reportStartDate", e.target.value)} />
              </label>
              <label>
                <span>To date</span>
                <input type="date" value={filters.reportEndDate} onChange={(e) => set("reportEndDate", e.target.value)} />
              </label>
              <button className="button subtle" onClick={() => {
                set("reportStudent", "All");
                set("reportSubject", "All");
                set("reportSemester", "All");
                set("reportStartDate", "");
                set("reportEndDate", "");
              }}>Clear filters</button>
            </div>

            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Attendance trend</h3>
                  <p>Present and absent records</p>
                </div>
                <select className="small-select" value={filters.reportPeriod} onChange={(e) => set("reportPeriod", e.target.value)}>
                  <option value="daily">Daily report</option>
                  <option value="monthly">Monthly report</option>
                </select>
              </div>
              <div className="report-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={filters.reportPeriod === "daily" ? dailyReport : monthlyReport}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#34302c" />
                    <XAxis dataKey={filters.reportPeriod === "daily" ? "date" : "month"} stroke="#aaa" />
                    <YAxis stroke="#aaa" allowDecimals={false} />
                    <Tooltip contentStyle={{ background: "#201d1a", border: "1px solid #514235", borderRadius: 10 }} />
                    <Legend />
                    <Bar dataKey="present" name="Present" fill="#b58b65" radius={[5, 5, 0, 0]} />
                    <Bar dataKey="absent" name="Absent" fill="#eeeeee" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Filtered attendance records</h3>
                  <p>{reportRecords.length} records match your filters</p>
                </div>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Roll number</th>
                      <th>Subject</th>
                      <th>Semester</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportRecords.map((record) => (
                      <tr key={record.id}>
                        <td>{record.studentName}</td>
                        <td>{record.rollNo}</td>
                        <td>{record.subjectName}</td>
                        <td>{record.semester}</td>
                        <td>{record.date}</td>
                        <td><StatusBadge status={record.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {reportRecords.length === 0 && <EmptyState text="No attendance records found for these filters." />}
              </div>
            </div>

            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Individual attendance percentage</h3>
                  <p>Internship and official engagement records are excluded from the calculation.</p>
                </div>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Student</th><th>Roll number</th><th>Eligible records</th><th>Present</th><th>Percentage</th></tr>
                  </thead>
                  <tbody>
                    {percentages.map((student) => (
                      <tr key={student.id}>
                        <td>{student.name}</td>
                        <td>{student.rollNo}</td>
                        <td>{student.total}</td>
                        <td>{student.present}</td>
                        <td><span className={`percentage ${student.percentage < filters.threshold ? "danger" : "good"}`}>{student.percentage}%</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {activeTab === "Subjects" && (
          <section className="page-section">
            <div className="welcome-row">
              <div>
                <h2>Subject management</h2>
                <p>Manage subjects available for attendance tracking.</p>
              </div>
              <button className="button primary" onClick={() => setSubjectFormOpen(true)}>
                <Plus size={17} /> Add subject
              </button>
            </div>

            <div className="subject-grid">
              {subjects.map((subject) => (
                <div className="panel subject-card" key={subject.id}>
                  <div className="subject-icon"><BookOpen size={21} /></div>
                  <h3>{subject.name}</h3>
                  <p>{subject.code}</p>
                  <span className="subject-semester">Semester {subject.semester}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {studentFormOpen && (
        <Modal title={editingStudent ? "Edit student" : "Add new student"} onClose={() => setStudentFormOpen(false)}>
          <form className="form-grid" onSubmit={submitStudent}>
            <label>Full name<input required value={studentForm.name} onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })} placeholder="Enter student name" /></label>
            <label>Roll number<input required value={studentForm.rollNo} onChange={(e) => setStudentForm({ ...studentForm, rollNo: e.target.value })} placeholder="Enter roll number" /></label>
            <label>Department
              <select value={studentForm.department} onChange={(e) => setStudentForm({ ...studentForm, department: e.target.value })}>
                <option>Computer Science</option>
                <option>Information Technology</option>
                <option>Electronics</option>
                <option>Mechanical</option>
                <option>Civil</option>
              </select>
            </label>
            <label>Semester
              <select value={studentForm.semester} onChange={(e) => setStudentForm({ ...studentForm, semester: e.target.value })}>
                {["1", "2", "3", "4", "5", "6", "7", "8"].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <label>Section
              <select value={studentForm.section} onChange={(e) => setStudentForm({ ...studentForm, section: e.target.value })}>
                <option>A</option><option>B</option><option>C</option>
              </select>
            </label>
            <div className="modal-actions">
              <button type="button" className="button subtle" onClick={() => setStudentFormOpen(false)}>Cancel</button>
              <button className="button primary" type="submit">{editingStudent ? "Save changes" : "Add student"}</button>
            </div>
          </form>
        </Modal>
      )}

      {subjectFormOpen && (
        <Modal title="Add new subject" onClose={() => setSubjectFormOpen(false)}>
          <form className="form-grid" onSubmit={submitSubject}>
            <label>Subject name<input required value={subjectForm.name} onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })} placeholder="Enter subject name" /></label>
            <label>Subject code<input required value={subjectForm.code} onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })} placeholder="e.g. CS601" /></label>
            <label>Semester
              <select value={subjectForm.semester} onChange={(e) => setSubjectForm({ ...subjectForm, semester: e.target.value })}>
                {["1", "2", "3", "4", "5", "6", "7", "8"].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <div className="modal-actions">
              <button type="button" className="button subtle" onClick={() => setSubjectFormOpen(false)}>Cancel</button>
              <button type="submit" className="button primary">Add subject</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="stat-card">
      <div className="stat-icon"><Icon size={20} /></div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function EmptyState({ text }) {
  return <div className="empty-state">{text}</div>;
}

function StatusBadge({ status }) {
  return <span className={`status-badge status-${status.toLowerCase()}`}>{STATUS_LABELS[status] || status}</span>;
}

function Modal({ title, children, onClose }) {
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="icon-button" type="button" onClick={onClose}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default App;