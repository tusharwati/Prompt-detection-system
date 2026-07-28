const BASE = "http://localhost:5050";

export const api = {
  login: (data) =>
    fetch(`${BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(res => res.json()),

  addEmployee: (data) =>
    fetch(`${BASE}/api/hr/add-employee`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(res => res.json()),

  getEmployees: () =>
    fetch(`${BASE}/api/hr/employees`).then(res => res.json()),

  getStats: () =>
    fetch(`${BASE}/api/hr/stats`).then(res => res.json()),
};


