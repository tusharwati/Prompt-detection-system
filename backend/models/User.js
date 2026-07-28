import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: String,
  username: String,
  password: String,
  role: {
    type: String,
    enum: ["HR", "employee"],
    default: "employee",
  },
  salary: Number,
});

export default mongoose.model("User", userSchema, "user");