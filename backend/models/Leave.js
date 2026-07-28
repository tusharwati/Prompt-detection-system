import mongoose from "mongoose";

const leaveSchema = new mongoose.Schema({
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  yearlyBalance: {
    type: Number,
    default: 20,
  },
  usedLeaves: {
    type: Number,
    default: 0,
  },
  year: {
    type: Number,
    default: new Date().getFullYear(),
  },
  leaveRequests: [{
    startDate: Date,
    endDate: Date,
    reason: String,
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  }],
}, {timestamps: true});

export default mongoose.model("Leave", leaveSchema);
