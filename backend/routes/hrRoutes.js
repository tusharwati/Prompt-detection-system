import express from "express";
import {
  addEmployee,
  getEmployees,
  getStats,
  addNote,
  getNotes,
  deleteNote,
  uploadDocument,
  getDocuments,
  deleteDocument,
  addAttendance,
  getAttendance,
  setLeaveBalance,
  getLeaveDetails,
  setSalary,
  getSalaryDetails,
} from "../controllers/hrController.js";

const router = express.Router();

// Employee Routes
router.post("/add-employee", addEmployee);
router.get("/employees", getEmployees);
router.get("/stats", getStats);

// Note Routes
router.post("/notes", addNote);
router.get("/notes", getNotes);
router.delete("/notes/:id", deleteNote);

// Document Routes
router.post("/documents", uploadDocument);
router.get("/documents", getDocuments);
router.delete("/documents/:id", deleteDocument);

// Attendance Routes
router.post("/attendance", addAttendance);
router.get("/attendance", getAttendance);

// Leave Routes
router.post("/leave/set-balance", setLeaveBalance);
router.get("/leave/details", getLeaveDetails);

// Salary Routes
router.post("/salary/set", setSalary);
router.get("/salary/details", getSalaryDetails);

export default router;

