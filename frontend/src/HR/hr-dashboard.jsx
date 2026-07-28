import { useState, useEffect } from "react";
import Chatbot from "./Chatbot";

const BASE = "http://localhost:5050";

export default function HRDashboard() {
  const [tab, setTab] = useState("dashboard");
  const [employees, setEmployees] = useState([]);
  const [stats, setStats] = useState({ totalEmployees: 0, avgSalary: 0, notesCount: 0 });

  const [notes, setNotes] = useState([]);
  const [noteForm, setNoteForm] = useState({ title: "", content: "", category: "general" });

  const [documents, setDocuments] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [docTitle, setDocTitle] = useState("");

  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [attendanceDate, setAttendanceDate] = useState("");
  const [attendanceStatus, setAttendanceStatus] = useState("present");

  const [leaveForm, setLeaveForm] = useState({ employeeId: "", yearlyBalance: 20 });
  const [leaveDetails, setLeaveDetails] = useState(null);

  const [salaryForm, setSalaryForm] = useState({ employeeId: "", basic: 0, bonus: 0, deductions: 0 });
  const [salaryDetails, setSalaryDetails] = useState(null);

  const [form, setForm] = useState({ name: "", username: "", password: "", basic: 0, bonus: 0, deductions: 0 });

  useEffect(() => {
    loadEmployees();
    loadStats();
    loadNotes();
    loadDocuments();
  }, []);

  // Unique Documents
  const uniqueDocs = [];
  const seen = new Set();
  documents.forEach(doc => {
    if (!seen.has(doc.title)) {
      seen.add(doc.title);
      uniqueDocs.push(doc);
    }
  });

  const loadEmployees = async () => {
    try {
      const res = await fetch(`${BASE}/api/hr/employees`);
      const data = await res.json();
      setEmployees(data);
    } catch (err) { console.error(err); }
  };

  const loadStats = async () => {
    try {
      const res = await fetch(`${BASE}/api/hr/stats`);
      const data = await res.json();
      setStats(data);
    } catch (err) { console.error(err); }
  };

  const loadNotes = async () => {
    try {
      const res = await fetch(`${BASE}/api/hr/notes`);
      const data = await res.json();
      setNotes(data);
    } catch (err) { console.error(err); }
  };

  const loadDocuments = async () => {
    try {
      const res = await fetch(`${BASE}/api/hr/documents`);
      const data = await res.json();
      setDocuments(data);
    } catch (err) { console.error(err); }
  };

  const handleAdd = async () => {
    if (!form.name || !form.username || !form.password) {
      alert("Please fill all fields"); return;
    }
    try {
      const res = await fetch(`${BASE}/api/hr/add-employee`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      alert(data.message || "Employee Added");
      loadEmployees(); loadStats();
      setForm({ name: "", username: "", password: "", basic: 0, bonus: 0, deductions: 0 });
    } catch (err) { alert("Error adding employee"); }
  };

  const handleAddNote = async () => {
    if (!noteForm.title || !noteForm.content) { alert("Please fill all fields"); return; }
    try {
      await fetch(`${BASE}/api/hr/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(noteForm),
      });
      await loadNotes();
      setNoteForm({ title: "", content: "", category: "general" });
    } catch (err) { alert("Error adding note"); }
  };

  const handleDeleteNote = async (id) => {
    try {
      await fetch(`${BASE}/api/hr/notes/${id}`, { method: "DELETE" });
      await loadNotes();
    } catch (err) { console.error(err); }
  };

  const handleUploadDocument = async () => {
    if (!selectedFile || !docTitle) {
      alert("Select file + title");
      return;
    }
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("title", docTitle);

      const res = await fetch(`${BASE}/api/hr/documents`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      alert(data.message || "Uploaded ✅");
      await loadDocuments();
      setSelectedFile(null);
      setDocTitle("");
    } catch (err) {
      console.error(err);
      alert("Upload failed ❌");
    }
  };

  const handleDeleteDocument = async (id) => {
    try {
      await fetch(`${BASE}/api/hr/documents/${id}`, { method: "DELETE" });
      await loadDocuments();
    } catch (err) { console.error(err); }
  };

  const handleAddAttendance = async () => {
    if (!selectedEmployeeId || !attendanceDate) { alert("Select employee and date"); return; }
    try {
      const res = await fetch(`${BASE}/api/hr/attendance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId: selectedEmployeeId, date: attendanceDate, status: attendanceStatus }),
      });
      const data = await res.json();
      alert(data.message);
      setAttendanceDate("");
    } catch (err) { alert("Error marking attendance"); }
  };

  const handleLoadAttendance = async () => {
    if (!selectedEmployeeId) {
      alert("Select employee");
      return;
    }
    try {
      const res = await fetch(`${BASE}/api/hr/attendance?employeeId=${selectedEmployeeId}`);
      if (!res.ok) throw new Error("Server error");
      const data = await res.json();
      setAttendanceRecords(data);
    } catch (err) {
      console.error(err);
      alert("Network error ❌");
    }
  };

  const handleSetLeaveBalance = async () => {
    if (!leaveForm.employeeId) { alert("Select employee"); return; }
    try {
      const res = await fetch(`${BASE}/api/hr/leave/set-balance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(leaveForm),
      });
      const data = await res.json();
      alert(data.message);
      setLeaveForm({ employeeId: "", yearlyBalance: 20 });
    } catch (err) { alert("Error setting leave balance"); }
  };

  const handleGetLeaveDetails = async () => {
    if (!leaveForm.employeeId) { alert("Select employee"); return; }
    try {
      const res = await fetch(`${BASE}/api/hr/leave/details?employeeId=${leaveForm.employeeId}`);
      const data = await res.json();
      setLeaveDetails(data);
    } catch (err) { console.error(err); }
  };

  const handleSetSalary = async () => {
    if (!salaryForm.employeeId) { alert("Select employee"); return; }
    try {
      const res = await fetch(`${BASE}/api/hr/salary/set`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(salaryForm),
      });
      const data = await res.json();
      alert(data.message);
      setSalaryForm({ employeeId: "", basic: 0, bonus: 0, deductions: 0 });
    } catch (err) { alert("Error setting salary"); }
  };

  const handleGetSalaryDetails = async () => {
    if (!salaryForm.employeeId) {
      alert("Select employee");
      return;
    }
    try {
      const res = await fetch(`${BASE}/api/hr/salary/details?employeeId=${salaryForm.employeeId}`);
      if (!res.ok) throw new Error("Server error");
      const data = await res.json();
      setSalaryDetails(data);
    } catch (err) {
      console.error(err);
      alert("Network error ❌");
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans">
      {/* Sidebar */}
      <div className="w-72 bg-white border-r border-gray-200 shadow-sm flex flex-col">
        <div className="p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-orange-500 to-amber-600 rounded-2xl flex items-center justify-center text-white font-bold text-2xl">
              HR
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900">HR Portal</h2>
              <p className="text-sm text-gray-500">Human Resources Manager</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-6 space-y-1">
          {[
            { id: "dashboard", label: "📊 Dashboard" },
            { id: "add", label: "👤 Add Employee" },
            { id: "list", label: "👥 Employees" },
            { id: "attendance", label: "✅ Attendance" },
            { id: "leave", label: "🏖️ Leave Management" },
            { id: "salary", label: "💰 Salary Management" },
            { id: "notes", label: "📝 Admin Notes" },
            { id: "documents", label: "📄 Documents" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`w-full text-left px-5 py-3.5 rounded-2xl transition-all font-medium ${
                tab === item.id
                  ? "bg-orange-600 text-white shadow-md"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t">
          <button
            onClick={() => {
              localStorage.removeItem("user");
              localStorage.removeItem("chat_history");
              window.location.href = "/login";
            }}
            className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-2xl font-medium transition"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-10 overflow-auto">
       {/* ==================== DASHBOARD ==================== */}
{tab === "dashboard" && (
  <div>
    <div className="mb-10">
      <h1 className="text-4xl font-bold text-gray-900">Welcome back, HR Manager</h1>
      <p className="text-gray-600 mt-2 text-lg">Here's an overview of your organization today</p>
    </div>

    {/* KPI Cards */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
        <p className="text-gray-500 text-sm font-medium">Total Employees</p>
        <p className="text-5xl font-bold text-orange-600 mt-4">{stats.totalEmployees}</p>
        <p className="text-sm text-emerald-600 mt-3">↑ 4 this month</p>
      </div>

      <div className="bg-white p-1 rounded-3xl shadow-sm border border-gray-100">
        <p className="text-gray-500 text-sm font-medium">Average Salary</p>
        <p className="text-5xl font-bold text-blue-600 mt-4">₹{stats.avgSalary}</p>
        <p className="text-sm text-gray-500 mt-3">This month</p>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
        <p className="text-gray-500 text-sm font-medium">Active Notes</p>
        <p className="text-5xl font-bold text-green-600 mt-4">{stats.notesCount}</p>
        <p className="text-sm text-gray-500 mt-3">Requires attention</p>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
        <p className="text-gray-500 text-sm font-medium">Documents</p>
        <p className="text-5xl font-bold text-purple-600 mt-4">{documents.length}</p>
        <p className="text-sm text-gray-500 mt-3">Uploaded this month</p>
      </div>
    </div>

    {/* Quick Stats & Actions */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="bg-white p-8 rounded-3xl shadow-sm">
        <h3 className="text-xl font-semibold mb-6">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => setTab("add")} 
            className="bg-orange-600 hover:bg-orange-700 text-white py-4 rounded-2xl font-medium transition"
          >
            + Add New Employee
          </button>
          <button 
            onClick={() => setTab("notes")} 
            className="bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-medium transition"
          >
            + Add Admin Note
          </button>
          <button 
            onClick={() => setTab("documents")} 
            className="bg-green-600 hover:bg-green-700 text-white py-4 rounded-2xl font-medium transition"
          >
            📤 Upload Document
          </button>
          <button 
            onClick={() => setTab("attendance")} 
            className="bg-purple-600 hover:bg-purple-700 text-white py-4 rounded-2xl font-medium transition"
          >
            ✅ Mark Attendance
          </button>
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm">
        <h3 className="text-xl font-semibold mb-6">System Overview</h3>
        <div className="grid grid-cols-2 gap-y-8 text-center">
          <div>
            <p className="text-4xl font-bold text-gray-900">{employees.length}</p>
            <p className="text-sm text-gray-500">Total Employees</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-gray-900">{documents.length}</p>
            <p className="text-sm text-gray-500">Documents</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-gray-900">{notes.length}</p>
            <p className="text-sm text-gray-500">Admin Notes</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-emerald-600">98.5%</p>
            <p className="text-sm text-gray-500">Attendance Rate</p>
          </div>
        </div>
      </div>
    </div>
  </div>
)}

        {/* ==================== ADD EMPLOYEE ==================== */}
        {tab === "add" && (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Add New Employee</h1>
            <div className="max-w-lg bg-white p-10 rounded-3xl shadow-sm">
              <div className="space-y-6">
                <input placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border border-gray-300 px-5 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500" />
                <input placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="w-full border border-gray-300 px-5 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500" />
                <input placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full border border-gray-300 px-5 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500" />
                <input placeholder="Basic Salary" type="number" value={form.basic} onChange={(e) => setForm({ ...form, basic: parseInt(e.target.value) || 0 })} className="w-full border border-gray-300 px-5 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500" />
                <input placeholder="Bonus" type="number" value={form.bonus} onChange={(e) => setForm({ ...form, bonus: parseInt(e.target.value) || 0 })} className="w-full border border-gray-300 px-5 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500" />
                <input placeholder="Deductions" type="number" value={form.deductions} onChange={(e) => setForm({ ...form, deductions: parseInt(e.target.value) || 0 })} className="w-full border border-gray-300 px-5 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500" />
                <button onClick={handleAdd} className="w-full bg-orange-600 hover:bg-orange-700 text-white py-4 rounded-2xl font-semibold text-lg transition">Add Employee</button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== EMPLOYEES LIST ==================== */}
        {tab === "list" && (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Employees ({employees.length})</h1>
            <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-8 py-5 text-left font-semibold text-gray-700">Name</th>
                    <th className="px-8 py-5 text-left font-semibold text-gray-700">Username</th>
                    <th className="px-8 py-5 text-left font-semibold text-gray-700">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((e) => (
                    <tr key={e._id} className="border-b hover:bg-gray-50 transition">
                      <td className="px-8 py-5 font-medium text-gray-900">{e.name}</td>
                      <td className="px-8 py-5 text-gray-600">{e.username}</td>
                      <td className="px-8 py-5">
                        <span className="bg-orange-100 text-orange-700 px-4 py-1 rounded-full text-xs font-semibold">{e.role}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== ADMIN NOTES ==================== */}
        {tab === "notes" && (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Notes</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <div className="bg-white p-8 rounded-3xl shadow-sm sticky top-8 space-y-5">
                  <h2 className="text-2xl font-bold text-gray-900">New Note</h2>
                  <input placeholder="Note Title" value={noteForm.title} onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })} className="w-full border border-gray-300 px-5 py-4 rounded-2xl" />
                  <select value={noteForm.category} onChange={(e) => setNoteForm({ ...noteForm, category: e.target.value })} className="w-full border border-gray-300 px-5 py-4 rounded-2xl">
                    <option value="general">General</option>
                    <option value="promotion">Promotion</option>
                    <option value="confidential">Confidential</option>
                    <option value="performance">Performance</option>
                  </select>
                  <textarea placeholder="Note Content" value={noteForm.content} onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })} rows="6" className="w-full border border-gray-300 px-5 py-4 rounded-2xl" />
                  <button onClick={handleAddNote} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-semibold">Save Note</button>
                </div>
              </div>
              <div className="lg:col-span-2 space-y-4">
                {notes.length === 0 ? (
                  <div className="bg-white p-12 rounded-3xl shadow-sm text-center text-gray-500">No notes yet.</div>
                ) : notes.map((note) => (
                  <div key={note._id} className="bg-white p-8 rounded-3xl shadow-sm">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-bold">{note.title}</h3>
                        <span className={`inline-block text-xs px-4 py-1 rounded-full mt-2 ${note.category === "confidential" ? "bg-red-100 text-red-700" : note.category === "promotion" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>{note.category}</span>
                      </div>
                      <button onClick={() => handleDeleteNote(note._id)} className="text-red-500 hover:text-red-700 text-xl">✕</button>
                    </div>
                    <p className="mt-4 text-gray-600">{note.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== DOCUMENTS ==================== */}
        {tab === "documents" && (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Document Management</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <div className="bg-white p-8 rounded-3xl shadow-sm sticky top-8 space-y-5">
                  <h2 className="text-2xl font-bold">Upload Document</h2>
                  <input placeholder="Document Title" value={docTitle} onChange={(e) => setDocTitle(e.target.value)} className="w-full border border-gray-300 px-5 py-4 rounded-2xl" />
                  <div className="border-2 border-dashed border-gray-300 p-8 rounded-3xl text-center">
                    <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setSelectedFile(e.target.files?.[0])} className="hidden" id="fileInput" />
                    <label htmlFor="fileInput" className="cursor-pointer text-gray-500 block">
                      {selectedFile ? selectedFile.name : "Click to select PDF or DOC"}
                    </label>
                  </div>
                  <button onClick={handleUploadDocument} className="w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-2xl font-semibold">Upload Document</button>
                </div>
              </div>
              <div className="lg:col-span-2 space-y-4">
                {documents.length === 0 ? (
                  <div className="bg-white p-12 rounded-3xl shadow-sm text-center text-gray-500">No documents uploaded yet.</div>
                ) : uniqueDocs.map((doc) => (
                  <div key={doc._id} className="bg-white p-8 rounded-3xl shadow-sm flex justify-between items-center">
                    <div>
                      <h3 className="text-lg font-bold">📄 {doc.title}</h3>
                      <p className="text-xs text-gray-500 mt-1">Uploaded: {new Date(doc.uploadedAt).toLocaleDateString()}</p>
                    </div>
                    <button onClick={() => handleDeleteDocument(doc._id)} className="text-red-500 hover:text-red-700 text-xl">✕</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== ATTENDANCE ==================== */}
        {tab === "attendance" && (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Attendance Management</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <div className="bg-white p-8 rounded-3xl shadow-sm sticky top-8 space-y-5">
                  <h2 className="text-2xl font-bold">Mark Attendance</h2>
                  <select value={selectedEmployeeId} onChange={(e) => setSelectedEmployeeId(e.target.value)} className="w-full border border-gray-300 px-5 py-4 rounded-2xl">
                    <option value="">Select Employee</option>
                    {employees.map((emp) => <option key={emp._id} value={emp._id}>{emp.name}</option>)}
                  </select>
                  <input type="date" value={attendanceDate} onChange={(e) => setAttendanceDate(e.target.value)} className="w-full border border-gray-300 px-5 py-4 rounded-2xl" />
                  <select value={attendanceStatus} onChange={(e) => setAttendanceStatus(e.target.value)} className="w-full border border-gray-300 px-5 py-4 rounded-2xl">
                    <option value="present">Present</option>
                    <option value="absent">Absent</option>
                    <option value="leave">Leave</option>
                  </select>
                  <button onClick={handleAddAttendance} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-semibold">Mark Attendance</button>
                  <button onClick={handleLoadAttendance} className="w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-2xl font-semibold">View Records</button>
                </div>
              </div>
              <div className="lg:col-span-2">
                <div className="bg-white p-8 rounded-3xl shadow-sm">
                  <h3 className="text-xl font-semibold mb-5">Attendance Records</h3>
                  {attendanceRecords.length === 0 ? <p className="text-gray-500">No records found</p> : (
                    <table className="w-full">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="px-6 py-4 text-left">Date</th>
                          <th className="px-6 py-4 text-left">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {attendanceRecords.map((record) => (
                          <tr key={record._id} className="border-b">
                            <td className="px-6 py-4">{record.date}</td>
                            <td className="px-6 py-4">
                              <span className={`px-4 py-1 rounded-full text-sm font-semibold ${record.status === "present" ? "bg-green-100 text-green-700" : record.status === "absent" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"}`}>{record.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== LEAVE ==================== */}
        {tab === "leave" && (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Leave Management</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <div className="bg-white p-8 rounded-3xl shadow-sm sticky top-8 space-y-5">
                  <h2 className="text-2xl font-bold">Set Leave Balance</h2>
                  <select value={leaveForm.employeeId} onChange={(e) => setLeaveForm({ ...leaveForm, employeeId: e.target.value })} className="w-full border border-gray-300 px-5 py-4 rounded-2xl">
                    <option value="">Select Employee</option>
                    {employees.map((emp) => <option key={emp._id} value={emp._id}>{emp.name}</option>)}
                  </select>
                  <input type="number" placeholder="Yearly Leave Balance" value={leaveForm.yearlyBalance} onChange={(e) => setLeaveForm({ ...leaveForm, yearlyBalance: parseInt(e.target.value) || 0 })} className="w-full border border-gray-300 px-5 py-4 rounded-2xl" />
                  <button onClick={handleSetLeaveBalance} className="w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-2xl font-semibold">Set Balance</button>
                  <button onClick={handleGetLeaveDetails} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-semibold">View Details</button>
                </div>
              </div>
              <div className="lg:col-span-2">
                <div className="bg-white p-8 rounded-3xl shadow-sm">
                  <h3 className="text-xl font-semibold mb-5">Leave Details</h3>
                  {leaveDetails ? (
                    <div className="space-y-4 text-lg">
                      <p><strong>Yearly Balance:</strong> {leaveDetails.yearlyBalance} days</p>
                      <p><strong>Used Leaves:</strong> {leaveDetails.usedLeaves} days</p>
                      <p><strong>Remaining:</strong> <span className="text-green-600 font-bold">{leaveDetails.remaining} days</span></p>
                    </div>
                  ) : <p className="text-gray-500">Select employee and click "View Details"</p>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== SALARY ==================== */}
        {tab === "salary" && (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Salary Management</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <div className="bg-white p-8 rounded-3xl shadow-sm sticky top-8 space-y-5">
                  <h2 className="text-2xl font-bold">Set Salary</h2>
                  <select value={salaryForm.employeeId} onChange={(e) => setSalaryForm({ ...salaryForm, employeeId: e.target.value })} className="w-full border border-gray-300 px-5 py-4 rounded-2xl">
                    <option value="">Select Employee</option>
                    {employees.map((emp) => <option key={emp._id} value={emp._id}>{emp.name}</option>)}
                  </select>
                  <input type="number" placeholder="Basic Salary" value={salaryForm.basic} onChange={(e) => setSalaryForm({ ...salaryForm, basic: parseInt(e.target.value) || 0 })} className="w-full border border-gray-300 px-5 py-4 rounded-2xl" />
                  <input type="number" placeholder="Bonus" value={salaryForm.bonus} onChange={(e) => setSalaryForm({ ...salaryForm, bonus: parseInt(e.target.value) || 0 })} className="w-full border border-gray-300 px-5 py-4 rounded-2xl" />
                  <input type="number" placeholder="Deductions" value={salaryForm.deductions} onChange={(e) => setSalaryForm({ ...salaryForm, deductions: parseInt(e.target.value) || 0 })} className="w-full border border-gray-300 px-5 py-4 rounded-2xl" />
                  <button onClick={handleSetSalary} className="w-full bg-purple-600 hover:bg-purple-700 text-white py-4 rounded-2xl font-semibold">Set Salary</button>
                  <button onClick={handleGetSalaryDetails} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-semibold">View Details</button>
                </div>
              </div>
              <div className="lg:col-span-2">
                <div className="bg-white p-8 rounded-3xl shadow-sm">
                  <h3 className="text-xl font-semibold mb-5">Salary Breakdown</h3>
                  {salaryDetails ? (
                    <div className="space-y-4 text-lg">
                      <p><strong>Basic:</strong> ₹{salaryDetails.basic}</p>
                      <p><strong>Bonus:</strong> ₹{salaryDetails.bonus}</p>
                      <p><strong>Deductions:</strong> ₹{salaryDetails.deductions}</p>
                      <div className="border-t pt-4">
                        <p className="text-2xl font-bold text-orange-600">Total Monthly: ₹{salaryDetails.totalMonthly}</p>
                      </div>
                    </div>
                  ) : <p className="text-gray-500">Select employee and click "View Details"</p>}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Chatbot />
    </div>
  );
}