import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import hrRoutes from "./routes/hrRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js";

dotenv.config();

const app = express();

// ✅ Connect DB FIRST
connectDB();

// ✅ CORS (clean & working)
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

// ✅ Middleware
app.use(express.json());

// ✅ Test route (very useful)
app.get("/", (req, res) => {
  res.send("Backend is running ✅");
});

app.get("/test", (req, res) => {
  res.json({ message: "CORS working ✅" });
});

// ✅ Routes
app.use("/api/auth", authRoutes);
app.use("/api/hr", hrRoutes);
app.use("/api/employee", employeeRoutes);


// ✅ Error handler (prevents crash → avoids fake CORS error)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Something went wrong" });
});

// ✅ Start server
const PORT = process.env.PORT || 5050;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

console.log("KEY:", process.env.GEMINI_API_KEY);

