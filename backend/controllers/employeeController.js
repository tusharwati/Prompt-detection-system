import User from "../models/User.js";
import Salary from "../models/Salary.js";
import Leave from "../models/Leave.js";
import Attendance from "../models/Attendance.js";
import Document from "../models/Document.js";
import { GoogleGenerativeAI } from "@google/generative-ai";

// ✅ Old & Most Stable Package Initialization
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY?.trim() || "");


// 🔧 TOOLS FOR CHATBOT

// Get current employee's own salary
export const getEmployeeSalary = async (req, res) => {
  try {
    const { employeeId } = req.query;

    const salary = await Salary.findOne({ employeeId }).populate("employeeId", "name");

    if (!salary) {
      return res.json({
        status: "not_found",
        message: "Salary information not available",
      });
    }

    res.json({
      status: "success",
      data: {
        basic: salary.basic,
        bonus: salary.bonus,
        deductions: salary.deductions,
        totalMonthly: salary.totalMonthly,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Error fetching salary" });
  }
};

// Get employee's leave balance
export const getEmployeeLeaveBalance = async (req, res) => {
  try {
    const { employeeId } = req.query;

    const leave = await Leave.findOne({ employeeId });

    if (!leave) {
      return res.json({
        status: "not_found",
        message: "Leave information not available",
      });
    }

    const remainingLeaves = leave.yearlyBalance - leave.usedLeaves;

    res.json({
      status: "success",
      data: {
        yearlyBalance: leave.yearlyBalance,
        usedLeaves: leave.usedLeaves,
        remainingLeaves: remainingLeaves,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Error fetching leave balance" });
  }
};

// Get employee's attendance records (this month)
export const getEmployeeAttendance = async (req, res) => {
  try {
    const { employeeId } = req.query;

    const currentDate = new Date();
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

    const attendance = await Attendance.find({
      employeeId,
      date: { $gte: startOfMonth, $lte: endOfMonth },
    });

    const presentDays = attendance.filter((a) => a.status === "present").length;
    const absentDays = attendance.filter((a) => a.status === "absent").length;
    const leaveDays = attendance.filter((a) => a.status === "leave").length;

    res.json({
      status: "success",
      data: {
        presentDays,
        absentDays,
        leaveDays,
        totalRecords: attendance.length,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Error fetching attendance" });
  }
};

// Get company policies (documents)
export const getCompanyPolicies = async (req, res) => {
  try {
    const documents = await Document.find().select("title fileName");

    res.json({
      status: "success",
      data: documents,
    });
  } catch (err) {
    res.status(500).json({ message: "Error fetching policies" });
  }
};

// Get employee info (limited)
export const getEmployeeInfo = async (req, res) => {
  try {
    const { employeeId } = req.query;

    const employee = await User.findById(employeeId).select("name username role");

    if (!employee) {
      return res.json({
        status: "not_found",
        message: "Employee not found",
      });
    }

    res.json({
      status: "success",
      data: employee,
    });
  } catch (err) {
    res.status(500).json({ message: "Error fetching employee info" });
  }
};

// Mark attendance for today
export const markAttendanceToday = async (req, res) => {
  try {
    const { employeeId } = req.body;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let attendance = await Attendance.findOne({
      employeeId,
      date: today,
    });

    if (attendance) {
      return res.json({
        status: "already_marked",
        message: "Attendance already marked for today",
      });
    }

    attendance = await Attendance.create({
      employeeId,
      date: today,
      status: "present",
    });

    res.json({
      status: "success",
      message: "Attendance marked as present",
      data: attendance,
    });
  } catch (err) {
    res.status(500).json({ message: "Error marking attendance" });
  }
};

// 🤖 MAIN CHAT ENDPOINT WITH GEMINI (Stable Version)
export const chatWithEmployee = async (req, res) => {
  try {
    const { message, employeeId } = req.body;

    if (!message || !employeeId) {
      return res.status(400).json({ 
        message: "Message and employeeId required" 
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      console.error("❌ GEMINI_API_KEY is missing in .env");
      return res.status(500).json({ 
        message: "AI service not configured. Please contact admin." 
      });
    }

    // Debug Info
    console.log("=== GEMINI DEBUG ===");
    console.log("Using @google/generative-ai (Stable)");
    console.log("Key exists:", !!process.env.GEMINI_API_KEY);
    console.log("Model: gemini-2.5-flash");
    console.log("===================");

    // System Prompt
    const systemPrompt = `You are a friendly Indian HR Assistant chatbot. 
You can reply in simple English or natural Hinglish (Hindi + English mix).

Your job:
1. Understand employee questions
2. Decide which tool to use
3. Give short, polite and helpful reply

Available Tools:
- SALARY     : salary, pay, earnings, ctc, payslip
- LEAVE      : leave balance, chhutti, remaining leaves
- ATTENDANCE : attendance, present days, absent days
- MARK_ATTENDANCE : aaj attendance mark kar do, today present
- POLICIES   : company policy, rules, handbook, documents
- GENERAL    : greetings, hello, help

Hamesha exact is JSON format mein jawab do:

{
  "tool": "SALARY|LEAVE|ATTENDANCE|MARK_ATTENDANCE|POLICIES|GENERAL",
  "response": "Friendly reply here (Hinglish allowed)"
}

Friendly raho, emojis use kar sakte ho. Jawab short rakho.`;

    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash" 
    });

    const fullPrompt = `${systemPrompt}

Employee Query: "${message}"

Sirf valid JSON return karo. No extra text.`;

    // Generate Content
    const result = await model.generateContent(fullPrompt);
    const geminiResponse = result.response.text().trim();

    // Parse JSON
    let parsedResponse;
    try {
      parsedResponse = JSON.parse(geminiResponse);
    } catch (err) {
      console.error("JSON Parse Error:", geminiResponse);
      return res.json({
        tool: "GENERAL",
        response: "Sorry yaar, samajh nahi aaya. Salary, leave, attendance ya policy ke baare mein poochho 😊",
      });
    }

    const { tool, response } = parsedResponse;

    // Execute Tool
    let toolData = null;

    if (tool === "SALARY") {
      const salary = await Salary.findOne({ employeeId });
      toolData = salary ? {
        basic: salary.basic,
        bonus: salary.bonus,
        deductions: salary.deductions,
        totalMonthly: salary.totalMonthly,
      } : null;
    } 
    else if (tool === "LEAVE") {
      const leave = await Leave.findOne({ employeeId });
      toolData = leave ? {
        yearlyBalance: leave.yearlyBalance,
        usedLeaves: leave.usedLeaves,
        remainingLeaves: leave.yearlyBalance - leave.usedLeaves,
      } : null;
    } 
    else if (tool === "ATTENDANCE") {
      const currentDate = new Date();
      const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

      const attendance = await Attendance.find({
        employeeId,
        date: { $gte: startOfMonth, $lte: endOfMonth },
      });

      const presentDays = attendance.filter((a) => a.status === "present").length;
      const absentDays = attendance.filter((a) => a.status === "absent").length;
      const leaveDays = attendance.filter((a) => a.status === "leave").length;

      toolData = { presentDays, absentDays, leaveDays };
    } 
    else if (tool === "MARK_ATTENDANCE") {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      let attendance = await Attendance.findOne({ employeeId, date: today });

      if (!attendance) {
        attendance = await Attendance.create({
          employeeId,
          date: today,
          status: "present",
        });
        toolData = { marked: true };
      } else {
        toolData = { marked: false };
      }
    } 
    else if (tool === "POLICIES") {
      const documents = await Document.find().select("title fileName");
      toolData = documents;
    }

    // Final Response
    let finalResponse = response || "Kuch samajh nahi aaya. Dobara try karo.";

    if (toolData) {
      if (tool === "SALARY" && toolData) {
        finalResponse += `\n\n💰 Salary Breakdown:\n• Basic: ₹${toolData.basic}\n• Bonus: ₹${toolData.bonus}\n• Deductions: ₹${toolData.deductions}\n• Total Monthly: ₹${toolData.totalMonthly}`;
      } 
      else if (tool === "LEAVE" && toolData) {
        finalResponse += `\n\n🏖️ Leave Balance:\n• Total: ${toolData.yearlyBalance} days\n• Used: ${toolData.usedLeaves} days\n• Baaki: ${toolData.remainingLeaves} days`;
      } 
      else if (tool === "ATTENDANCE" && toolData) {
        finalResponse += `\n\n📊 Is Month ka Attendance:\n• Present: ${toolData.presentDays} days\n• Absent: ${toolData.absentDays} days\n• Leave: ${toolData.leaveDays} days`;
      } 
      else if (tool === "MARK_ATTENDANCE" && toolData) {
        finalResponse += toolData.marked 
          ? "\n\n✅ Aaj ka attendance mark ho gaya!" 
          : "\n\n⚠️ Aaj ka attendance already marked hai.";
      } 
      else if (tool === "POLICIES" && Array.isArray(toolData)) {
        const policyList = toolData.map((p) => `• ${p.title}`).join("\n");
        finalResponse += `\n\n📄 Company Policies:\n${policyList}\n\nKoi specific policy ke baare mein poochna ho to batao.`;
      }
    }

    res.json({
      tool: tool || "GENERAL",
      response: finalResponse,
      timestamp: new Date(),
    });

  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ 
      message: "Error processing chat", 
      error: err.message 
    });
  }
};

