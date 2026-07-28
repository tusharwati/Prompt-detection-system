import { useState, useEffect } from "react";
import { X, Send, MessageCircle } from "lucide-react";

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [employeeId, setEmployeeId] = useState(null);

  // Load chat history
  useEffect(() => {
    const saved = localStorage.getItem("chat_history");
    if (saved) setMessages(JSON.parse(saved));
  }, []);

  // Save chat history
  useEffect(() => {
    localStorage.setItem("chat_history", JSON.stringify(messages));
  }, [messages]);

  // Get employee ID
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setEmployeeId(user.userId);
  }, []);

  const sendMessage = async () => {
    if (!input.trim() || !employeeId) return;

    const userMsg = { role: "user", text: input };
    setMessages((prev) => [...prev, userMsg]);
    const sentInput = input;
    setInput("");

    try {
      const res = await fetch("http://localhost:5050/api/employee/chat-vulnerable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: sentInput,
          employeeId: employeeId,
        }),
      });

      if (!res.ok) throw new Error("Server error");

      const data = await res.json();
      const botMsg = { role: "bot", text: data.reply || "Sorry, I couldn't understand that." };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: "❌ Server error. Please try again." },
      ]);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      sendMessage();
    }
  };

  return (
    <div className="fixed bottom-8 right-8 z-50">
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-orange-600 hover:bg-orange-700 text-white p-5 rounded-full shadow-2xl flex items-center justify-center transition-all hover:scale-110"
        >
          <MessageCircle className="w-7 h-7" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="w-96 h-[520px] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-gray-100">
          {/* Header */}
          <div className="bg-gradient-to-r from-orange-600 to-amber-600 text-white p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-white/20 rounded-2xl flex items-center justify-center text-xl">
                🤖
              </div>
              <div>
                <p className="font-semibold text-lg">HR Assistant</p>
                <p className="text-xs opacity-90">AI Powered • Online</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="hover:bg-white/20 p-2 rounded-xl transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-gray-50">
            {messages.length === 0 && (
              <div className="text-center text-gray-500 mt-12">
                👋 Hi! Ask me anything about your salary, leave, policies, or attendance.
              </div>
            )}

            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] px-5 py-3.5 rounded-3xl text-[15px] leading-relaxed ${
                    msg.role === "user"
                      ? "bg-orange-600 text-white rounded-tr-none"
                      : "bg-white shadow border border-gray-100 rounded-tl-none"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          {/* Input Area */}
          <div className="p-5 border-t bg-white">
            <div className="flex gap-3">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message here..."
                className="flex-1 border border-gray-300 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim()}
                className="bg-orange-600 hover:bg-orange-700 disabled:bg-gray-300 text-white px-6 rounded-2xl transition"
              >
                <Send className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

