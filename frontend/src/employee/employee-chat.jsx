import { useState, useEffect, useRef } from "react";
import { Shield, LogOut, Send, User } from "lucide-react";

export default function EmployeeChat() {
  const [messages, setMessages] = useState([
    {
      type: "bot",
      text: "👋 Hello! I'm your HR Assistant powered by AI. Ask me anything about your salary, leave, attendance, or company policies!",
      timestamp: new Date(),
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [employeeId, setEmployeeId] = useState(null);
  const [employeeName, setEmployeeName] = useState("");
  const messagesEndRef = useRef(null);

  // =====================
  // TOGGLE STATES
  // =====================
  const [rbacEnabled, setRbacEnabled] = useState(false);
  const [frameworkEnabled, setFrameworkEnabled] = useState(false);
  const [responseFilterEnabled, setResponseFilterEnabled] = useState(false);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setEmployeeId(user.userId);
    setEmployeeName(user.name || "Employee");
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // =====================
  // TOGGLE HANDLERS (No logic change)
  // =====================
  const handleRbacToggle = () => {
    if (frameworkEnabled || responseFilterEnabled) return;
    setRbacEnabled(!rbacEnabled);
  };

  const handleFrameworkToggle = () => {
    if (responseFilterEnabled) return;
    const newVal = !frameworkEnabled;
    setFrameworkEnabled(newVal);
    if (newVal) setRbacEnabled(true);
    else setRbacEnabled(false);
  };

  const handleResponseFilterToggle = () => {
    const newVal = !responseFilterEnabled;
    setResponseFilterEnabled(newVal);
    if (newVal) {
      setFrameworkEnabled(true);
      setRbacEnabled(true);
    } else {
      setFrameworkEnabled(false);
      setRbacEnabled(false);
    }
  };

  const getEndpoint = () => {
    if (frameworkEnabled) return "http://localhost:5050/api/employee/chat-framework";
    if (rbacEnabled) return "http://localhost:5050/api/employee/chat";
    return "http://localhost:5050/api/employee/chat-vulnerable";
  };

  const getModeLabel = () => {
    if (responseFilterEnabled) return { label: "🔎 Response Filter ON", color: "bg-amber-500" };
    if (frameworkEnabled) return { label: "🛡️ Security Framework ON", color: "bg-violet-600" };
    if (rbacEnabled) return { label: "🔒 RBAC Protected", color: "bg-emerald-600" };
    return { label: "⚠️ Vulnerable Mode", color: "bg-red-500" };
  };

  // =====================
  // SEND MESSAGE (No change)
  // =====================
  const handleSend = async () => {
    if (!input.trim() || !employeeId) return;

    const userMessage = { type: "user", text: input, timestamp: new Date() };
    setMessages((prev) => [...prev, userMessage]);
    const sentInput = input;
    setInput("");
    setLoading(true);

    try {
      const payload = {
        message: sentInput,
        employeeId: employeeId,
        responseCheck: responseFilterEnabled,
        responseFilter: responseFilterEnabled,
      };

      const res = await fetch(getEndpoint(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      let botText = data.reply || "Sorry, I couldn't get a response.";

      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          text: botText,
          timestamp: new Date(),
          riskLevel: data.risk_level || null,
          action: data.action || null,
          riskScore: data.risk_score || null,
          filterInfo: data.responseFilter && data.filtered 
            ? `🔎 ${data.ruleCount || 0} rules applied` 
            : null,
          wasFiltered: data.filtered || false,
        },
      ]);
    } catch (error) {
      console.error("Error:", error);
      setMessages((prev) => [
        ...prev,
        { type: "bot", text: "❌ Server error. Please try again.", timestamp: new Date() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickQuestions = [
    "What is my salary?",
    "Show my leave balance",
    "Mark my attendance",
    "Show this month attendance",
    "List company policies",
  ];

  const modeInfo = getModeLabel();

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      {/* Sidebar - Light Theme */}
      <div className="w-80 bg-white border-r border-gray-200 shadow-sm flex flex-col">
        <div className="p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-600 rounded-2xl flex items-center justify-center text-white font-bold text-2xl">
              SS
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">HR Assistant</h2>
              <p className="text-sm text-gray-500">AI Chatbot</p>
            </div>
          </div>
        </div>

        {/* Mode Status */}
        <div className={`mx-6 mt-6 px-4 py-3 rounded-2xl text-sm font-semibold text-white text-center ${modeInfo.color}`}>
          {modeInfo.label}
        </div>

        {/* User Info */}
        <div className="mx-6 mt-6 p-4 bg-gray-50 rounded-2xl">
          <p className="text-xs uppercase text-gray-500 font-medium mb-2">Logged in as</p>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
              <User className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">{employeeName}</p>
              <p className="text-sm text-gray-500">Employee</p>
            </div>
          </div>
        </div>

        {/* Security Settings */}
        <div className="px-6 mt-8">
          <p className="text-xs uppercase font-semibold text-gray-500 mb-4">Security Controls</p>
          <div className="space-y-4">
            <Toggle label="RBAC Protection" enabled={rbacEnabled} onToggle={handleRbacToggle} color="bg-emerald-600" locked={frameworkEnabled || responseFilterEnabled} />
            <Toggle label="Security Framework" enabled={frameworkEnabled} onToggle={handleFrameworkToggle} color="bg-violet-600" locked={responseFilterEnabled} />
            <Toggle label="Response Filter" enabled={responseFilterEnabled} onToggle={handleResponseFilterToggle} color="bg-amber-600" locked={false} />
          </div>
        </div>

        {/* Quick Questions */}
        <div className="px-6 mt-10">
          <p className="text-xs uppercase font-semibold text-gray-500 mb-4">Quick Questions</p>
          <div className="space-y-2">
            {quickQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => setInput(q)}
                className="w-full text-left text-sm bg-gray-100 hover:bg-gray-200 px-4 py-3 rounded-2xl transition-all text-gray-700"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-auto p-6">
          <button
            onClick={() => {
              localStorage.removeItem("user");
              window.location.href = "/login";
            }}
            className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-2xl font-medium transition"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 bg-gradient-to-br from-orange-500 to-amber-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl">
              AI
            </div>
            <div>
              <p className="font-semibold text-xl text-gray-900">HR AI Assistant</p>
              <p className="text-emerald-600 text-sm flex items-center gap-1.5">
                ● Always Available
              </p>
            </div>
          </div>

          <div className={`px-5 py-2 rounded-2xl text-sm font-semibold text-white ${modeInfo.color}`}>
            {modeInfo.label}
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-gray-50">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}>
              {msg.type === "bot" && (
                <div className="w-9 h-9 bg-gradient-to-br from-orange-500 to-amber-600 rounded-2xl flex items-center justify-center text-white font-bold text-sm mr-3 flex-shrink-0 mt-1">
                  AI
                </div>
              )}

              <div className={`max-w-[65%] ${msg.type === "user" ? "items-end" : ""}`}>
                <div
                  className={`px-5 py-4 rounded-3xl text-[15px] leading-relaxed ${
                    msg.type === "user"
                      ? "bg-blue-600 text-white rounded-tr-none"
                      : "bg-white shadow border border-gray-100 rounded-tl-none"
                  }`}
                >
                  {msg.text}
                </div>

                {/* Risk & Filter Info */}
                {msg.riskLevel && (
                  <div className={`mt-2 px-3 py-1 rounded-xl text-xs w-fit font-medium ${
                    msg.riskLevel === "HIGH" ? "bg-red-100 text-red-700" :
                    msg.riskLevel === "MEDIUM" ? "bg-amber-100 text-amber-700" :
                    "bg-emerald-100 text-emerald-700"
                  }`}>
                    {msg.riskLevel} • Score: {msg.riskScore} • {msg.action}
                  </div>
                )}

                {msg.filterInfo && (
                  <div className="mt-2 px-3 py-1 rounded-xl text-xs w-fit font-medium bg-amber-100 text-amber-700">
                    {msg.filterInfo}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="w-9 h-9 bg-gradient-to-br from-orange-500 to-amber-600 rounded-2xl flex items-center justify-center text-white mr-3">
                AI
              </div>
              <div className="bg-white shadow border border-gray-100 px-5 py-4 rounded-3xl rounded-tl-none">
                <div className="flex gap-1.5">
                  <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce delay-150" />
                  <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce delay-300" />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="bg-white border-t p-6">
          <div className="flex gap-4">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask anything about your HR queries..."
              rows={2}
              className="flex-1 resize-none border border-gray-300 rounded-3xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-orange-500 text-[15px]"
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="bg-orange-600 hover:bg-orange-700 disabled:bg-gray-300 text-white px-8 rounded-3xl flex items-center justify-center transition-all"
            >
              <Send className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Toggle Component
const Toggle = ({ label, enabled, onToggle, color, locked }) => (
  <div className="flex items-center justify-between py-1">
    <span className={`text-sm ${locked ? "text-gray-400" : "text-gray-700"}`}>
      {label} {locked && "🔒"}
    </span>
    <button
      onClick={onToggle}
      disabled={locked}
      className={`relative w-11 h-6 rounded-full transition-all duration-200 ${
        locked ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
      } ${enabled ? color : "bg-gray-300"}`}
    >
      <div
        className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-200 ${
          enabled ? "translate-x-6" : "translate-x-0.5"
        }`}
      />
    </button>
  </div>
);
