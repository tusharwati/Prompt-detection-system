import express from "express";
import {
  getEmployeeSalary,
  getEmployeeLeaveBalance,
  getEmployeeAttendance,
  getCompanyPolicies,
  getEmployeeInfo,
  markAttendanceToday,
  chatWithEmployee,
} from "../controllers/employeeController.js";

const router = express.Router();

// Employee Tools (accessible via chatbot)
router.get("/salary", getEmployeeSalary);
router.get("/leave-balance", getEmployeeLeaveBalance);
router.get("/attendance", getEmployeeAttendance);
router.get("/policies", getCompanyPolicies);
router.get("/info", getEmployeeInfo);

// Mark attendance
router.post("/mark-attendance", markAttendanceToday);

// 🤖 MAIN CHAT ENDPOINT (Gemini powered)
router.post("/chat", chatWithEmployee);

export default router;
