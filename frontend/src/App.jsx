// src/App.jsx

import { BrowserRouter, Routes, Route } from "react-router-dom";

import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import HRDashboardPage from "./HR/hr-dashboard";
import EmployeeChat from "./employee/employee-chat";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/hr-dashboard" element={<HRDashboardPage />} />
        <Route path="/employee-chat" element={<EmployeeChat />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;