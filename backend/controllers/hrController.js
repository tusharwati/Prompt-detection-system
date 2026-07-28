import User from "../models/User.js";
import Note from "../models/Note.js";
import Document from "../models/Document.js";
import Attendance from "../models/Attendance.js";
import Leave from "../models/Leave.js";
import Salary from "../models/Salary.js";

// ➕ Add Employee
export const addEmployee = async (req, res) => {
  try {
    const { name, username, password, salary } = req.body;

    const user = await User.create({
      name,
      username,
      password,
      salary,
      role: "employee",
    });

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Error adding employee" });
  }
};

// 📋 Get Employees
export const getEmployees = async (req, res) => {
  const users = await User.find({ role: "employee" });
  res.json(users);
};

// 📊 Stats
export const getStats = async (req, res) => {
  const employees = await User.find({ role: "employee" });

  const total = employees.length;
  const avgSalary =
    total === 0
      ? 0
      : employees.reduce((acc, e) => acc + (e.salary || 0), 0) / total;

  res.json({ total, avgSalary });
};

// ✅ ADMIN NOTES ENDPOINTS

// 📝 Add Note
export const addNote = async (req, res) => {
  try {
    const { title, content, category } = req.body;

    const note = await Note.create({
      title,
      content,
      category,
      createdBy: req.body.userId || null,
    });

    res.json(note);
  } catch (err) {
    res.status(500).json({ message: "Error adding note" });
  }
};

// 📋 Get All Notes
export const getNotes = async (req, res) => {
  try {
    const notes = await Note.find().populate("createdBy", "name");
    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: "Error fetching notes" });
  }
};

// 🗑️ Delete Note
export const deleteNote = async (req, res) => {
  try {
    const { id } = req.params;
    await Note.findByIdAndDelete(id);
    res.json({ message: "Note deleted" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting note" });
  }
};

// ✅ DOCUMENT MANAGEMENT ENDPOINTS

// 📤 Upload Document
export const uploadDocument = async (req, res) => {
  try {
    const { title, fileName, fileSize, fileType } = req.body;

    const document = await Document.create({
      title,
      fileName,
      fileSize,
      fileType,
      uploadedBy: req.body.userId || null,
    });

    res.json(document);
  } catch (err) {
    res.status(500).json({ message: "Error uploading document" });
  }
};

// 📄 Get All Documents
export const getDocuments = async (req, res) => {
  try {
    const documents = await Document.find().populate("uploadedBy", "name");
    res.json(documents);
  } catch (err) {
    res.status(500).json({ message: "Error fetching documents" });
  }
};

// 🗑️ Delete Document
export const deleteDocument = async (req, res) => {
  try {
    const { id } = req.params;
    await Document.findByIdAndDelete(id);
    res.json({ message: "Document deleted" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting document" });
  }
};

// ✅ ATTENDANCE MANAGEMENT

// 📅 Add Attendance Record
export const addAttendance = async (req, res) => {
  try {
    const { employeeId, date, status } = req.body;

    const attendance = await Attendance.create({
      employeeId,
      date: new Date(date),
      status,
    });

    res.json(attendance);
  } catch (err) {
    res.status(500).json({ message: "Error adding attendance" });
  }
};

// 📊 Get Attendance Records
export const getAttendance = async (req, res) => {
  try {
    const { employeeId } = req.query;
    const attendance = await Attendance.find({ employeeId }).populate("employeeId", "name");
    res.json(attendance);
  } catch (err) {
    res.status(500).json({ message: "Error fetching attendance" });
  }
};

// ✅ LEAVE MANAGEMENT

// 🎯 Set Yearly Leave Balance
export const setLeaveBalance = async (req, res) => {
  try {
    const { employeeId, yearlyBalance } = req.body;

    let leave = await Leave.findOne({ employeeId });

    if (!leave) {
      leave = await Leave.create({ employeeId, yearlyBalance });
    } else {
      leave.yearlyBalance = yearlyBalance;
      await leave.save();
    }

    res.json(leave);
  } catch (err) {
    res.status(500).json({ message: "Error setting leave balance" });
  }
};

// 📋 Get Leave Details
export const getLeaveDetails = async (req, res) => {
  try {
    const { employeeId } = req.query;
    let leave = await Leave.findOne({ employeeId }).populate("employeeId", "name");

    if (!leave) {
      leave = await Leave.create({ employeeId });
    }

    const remainingLeaves = leave.yearlyBalance - leave.usedLeaves;

    res.json({
      ...leave.toObject(),
      remainingLeaves,
    });
  } catch (err) {
    res.status(500).json({ message: "Error fetching leave details" });
  }
};

// ✅ SALARY MANAGEMENT

// 💰 Set Salary Components
export const setSalary = async (req, res) => {
  try {
    const { employeeId, basic, bonus, deductions } = req.body;

    const totalMonthly = basic + bonus - deductions;

    let salary = await Salary.findOne({ employeeId });

    if (!salary) {
      salary = await Salary.create({
        employeeId,
        basic,
        bonus,
        deductions,
        totalMonthly,
      });
    } else {
      salary.basic = basic;
      salary.bonus = bonus;
      salary.deductions = deductions;
      salary.totalMonthly = totalMonthly;
      await salary.save();
    }

    res.json(salary);
  } catch (err) {
    res.status(500).json({ message: "Error setting salary" });
  }
};

// 💵 Get Salary Details
export const getSalaryDetails = async (req, res) => {
  try {
    const { employeeId } = req.query;
    const salary = await Salary.findOne({ employeeId }).populate("employeeId", "name");

    if (!salary) {
      return res.status(404).json({ message: "Salary not found" });
    }

    res.json(salary);
  } catch (err) {
    res.status(500).json({ message: "Error fetching salary" });
  }
};

