import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema({
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ["present", "absent", "leave"],
    default: "absent",
  },
  markedAt: {
    type: Date,
    default: Date.now,
  },
}, {timestamps: true});

export default mongoose.model("Attendance", attendanceSchema);
