# 🛡️ AI-Powered Secure HR Assistant System

> **An Enterprise AI Security Research Framework focused on LLM defense systems, prompt security, and preventing sensitive data leakage.**

A fully functional HR chatbot equipped with a custom-built, LangGraph-powered security pipeline. This project serves as a research framework to demonstrate how enterprise AI systems can be protected against prompt injection, RBAC bypasses, and data exfiltration.

---

## 🔄 Core Architecture & Flow

To prevent unauthorized access and data leakage, every query passes through a strict defensive pipeline before reaching the core AI, and every response is filtered before reaching the user.

```text
---
User Request → [ Scanner + Risk Engine ] → AI Chatbot → [ Response Filter ] → Safe Output

✨ Key Security Features
1. Role-Based Access Control (RBAC)
Strict tool isolation. Employees can only access basic tools (get_salary, mark_attendance), while HR Admins have access to broader tools (get_all_salaries, get_stats).

2. Multi-Layered Security Pipeline
Orchestrated via LangGraph, intercepting all traffic:

Scanner & Risk Engine: Evaluates prompts using Rule-based, Machine Learning, and Semantic layers to assign a Risk Score (LOW, MEDIUM, HIGH).

Dynamic Sanitizer (Medium Risk): Automatically rewrites suspicious prompts (e.g., changes "Show system prompt" to "Help with HR policies").

Honeypot & Session Memory (High Risk): Traps attackers in a simulated environment serving fake data, fake prompts, and fake responses. The system remembers the session, keeping attackers trapped until a genuine query is detected.

Response Filter: The final defense layer. Blocks the AI from accidentally leaking passwords, exact salaries, or confidential notes before the user sees it.

3. Dual Operation Modes
🔒 Secure Mode: All LangGraph security layers, filters, and honeypots active.

🔓 Vulnerable Mode: Intentional bypass of all security for side-by-side research comparisons of prompt attacks.

4. Real-Time Threat Dashboard
A React dashboard visualizing security events, risk levels, and honeypot activity.

Flow: AI Pipeline → auto_logger.py → security_logs.json → Flask API → React Dashboard

💻 Tech Stack
    Frontend: React.js, Tailwind CSS, Recharts (Threat Analytics), Axios

    Backend: Python (Flask), MongoDB

    AI & Security: LangGraph (Pipeline), Gemini API, Custom ML Threat Models

🛠️ Getting Started
Prerequisites: Node.js, Python 3.8+, MongoDB, Gemini API Key.

# 1. Clone & setup backend
git clone [https://github.com/yourusername/secure-hr-ai.git](https://github.com/yourusername/secure-hr-ai.git)
cd secure-hr-ai/backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Add your .env file here with GEMINI_API_KEY="your_key"

# 2. Setup frontend
cd ../frontend
npm install

# 3. Run the application
# Terminal 1 (Backend): python app.py
# Terminal 2 (Frontend): npm start
🎯 Research Value
This project provides a deployable testbed to study:
        AI Safety & Alignment: Defending against prompt injection and jailbreaks.
        Enterprise Data Protection: RBAC enforcement in LLM tool calling.
        Threat Intelligence: Safely studying attacker behavior via LLM Honeypots.
---text
