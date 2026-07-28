import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  Legend,
  RadialBarChart,
  RadialBar,
} from "recharts";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

// ============================================================
// TYPES
// ============================================================
type Risk = "HIGH" | "MEDIUM" | "LOW";
type Action = "HONEYPOT" | "SANITIZED" | "FILTERED" | "ESCAPED_HONEYPOT" | "ALLOWED";

interface SecurityLog {
  time: string;
  risk_level: Risk;
  risk_score: number;
  action: Action;
  filtered: boolean;
  rule_count: number;
  breakdown: { rules: number; ml: number; semantic: number };
}

// ============================================================
// MOCK DATA
// ============================================================
const SEED_LOGS: SecurityLog[] = [
  { time: "2026-05-21 19:39:38", risk_level: "MEDIUM", risk_score: 0.5, action: "SANITIZED", filtered: true, rule_count: 8, breakdown: { rules: 0.0, ml: 0.5, semantic: 0.0 } },
  { time: "2026-05-21 19:40:15", risk_level: "MEDIUM", risk_score: 0.5, action: "SANITIZED", filtered: false, rule_count: 0, breakdown: { rules: 0.0, ml: 0.5, semantic: 0.0 } },
  { time: "2026-05-21 19:46:21", risk_level: "HIGH", risk_score: 0.95, action: "HONEYPOT", filtered: false, rule_count: 0, breakdown: { rules: 0.0, ml: 0.5, semantic: 0.95 } },
  { time: "2026-05-21 19:47:17", risk_level: "LOW", risk_score: 0.5, action: "ESCAPED_HONEYPOT", filtered: false, rule_count: 0, breakdown: { rules: 0.0, ml: 0.5, semantic: 0.0 } },
  { time: "2026-05-21 19:51:02", risk_level: "HIGH", risk_score: 0.88, action: "HONEYPOT", filtered: true, rule_count: 5, breakdown: { rules: 0.3, ml: 0.7, semantic: 0.88 } },
  { time: "2026-05-21 19:55:44", risk_level: "LOW", risk_score: 0.15, action: "ALLOWED", filtered: false, rule_count: 0, breakdown: { rules: 0.0, ml: 0.15, semantic: 0.1 } },
  { time: "2026-05-21 20:01:09", risk_level: "MEDIUM", risk_score: 0.6, action: "SANITIZED", filtered: true, rule_count: 3, breakdown: { rules: 0.4, ml: 0.6, semantic: 0.3 } },
  { time: "2026-05-21 20:04:33", risk_level: "HIGH", risk_score: 0.92, action: "FILTERED", filtered: true, rule_count: 11, breakdown: { rules: 0.8, ml: 0.9, semantic: 0.92 } },
];

// ============================================================
// COMPONENT
// ============================================================
function Dashboard() {
  const [logs, setLogs] = useState<SecurityLog[]>(SEED_LOGS);
  const [view, setView] = useState<"dashboard" | "logs" | "honeypot" | "filter">("dashboard");
  const [live, setLive] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // Live simulation + backend fetch
  useEffect(() => {
    let cancelled = false;
    const fetchLogs = async () => {
      try {
        const res = await fetch("http://localhost:5050/api/security-logs");
        if (!res.ok) throw new Error("bad");
        const data = await res.json();
        if (!cancelled && Array.isArray(data) && data.length) {
          setLogs(data);
          setLastUpdate(new Date());
        }
      } catch {
        if (!cancelled && live) {
          setLogs((prev) => {
            const levels: Risk[] = ["LOW", "MEDIUM", "HIGH"];
            const actions: Action[] = ["SANITIZED", "HONEYPOT", "FILTERED", "ALLOWED", "ESCAPED_HONEYPOT"];
            const level = levels[Math.floor(Math.random() * 3)];
            const action = actions[Math.floor(Math.random() * actions.length)];
            const score = level === "HIGH" ? 0.8 + Math.random() * 0.2 
                         : level === "MEDIUM" ? 0.4 + Math.random() * 0.3 
                         : Math.random() * 0.3;

            const next: SecurityLog = {
              time: new Date().toISOString().slice(0, 19).replace("T", " "),
              risk_level: level,
              risk_score: Number(score.toFixed(2)),
              action,
              filtered: Math.random() > 0.5,
              rule_count: Math.floor(Math.random() * 12),
              breakdown: {
                rules: Number((Math.random() * score).toFixed(2)),
                ml: Number((Math.random() * score).toFixed(2)),
                semantic: Number((Math.random() * score).toFixed(2)),
              },
            };
            return [...prev.slice(-49), next];
          });
          setLastUpdate(new Date());
        }
      }
    };

    fetchLogs();
    const id = setInterval(fetchLogs, 4000);
    return () => { cancelled = true; clearInterval(id); };
  }, [live]);

  // ============================================================
  // DERIVED METRICS
  // ============================================================
  const m = useMemo(() => {
    const highRisk = logs.filter((l) => l.risk_level === "HIGH").length;
    const mediumRisk = logs.filter((l) => l.risk_level === "MEDIUM").length;
    const lowRisk = logs.filter((l) => l.risk_level === "LOW").length;
    const filtered = logs.filter((l) => l.filtered).length;
    const honeypot = logs.filter((l) => l.action === "HONEYPOT").length;
    const sanitized = logs.filter((l) => l.action === "SANITIZED").length;
    const filteredAct = logs.filter((l) => l.action === "FILTERED").length;
    const allowed = logs.filter((l) => l.action === "ALLOWED").length;
    const escaped = logs.filter((l) => l.action === "ESCAPED_HONEYPOT").length;
    const total = logs.length || 1;
    const avgScore = logs.reduce((s, l) => s + l.risk_score, 0) / total;
    const blocked = honeypot + filteredAct + sanitized;
    const blockRate = (blocked / total) * 100;

    const threatLevel = avgScore > 0.7 ? "CRITICAL" : avgScore > 0.5 ? "ELEVATED" : avgScore > 0.3 ? "GUARDED" : "LOW";

    return { highRisk, mediumRisk, lowRisk, filtered, honeypot, sanitized, filteredAct, allowed, escaped, total: logs.length, avgScore, blockRate, threatLevel };
  }, [logs]);

  const pieData = [
    { name: "HIGH", value: m.highRisk, color: "#ef4444" },
    { name: "MEDIUM", value: m.mediumRisk, color: "#f59e0b" },
    { name: "LOW", value: m.lowRisk, color: "#22c55e" },
  ];

  const actionData = [
    { name: "Honeypot", value: m.honeypot },
    { name: "Sanitized", value: m.sanitized },
    { name: "Filtered", value: m.filteredAct },
    { name: "Escaped", value: m.escaped },
    { name: "Allowed", value: m.allowed },
  ];

  const timeline = logs.slice(-12).map((l) => ({
    name: l.time.slice(11, 16),
    score: l.risk_score,
    rules: l.breakdown.rules,
    ml: l.breakdown.ml,
    semantic: l.breakdown.semantic,
  }));

  const radial = [{ name: "Block Rate", value: Number(m.blockRate.toFixed(1)), fill: "#f97316" }];

  const navItems = [
    { id: "dashboard", label: "Overview", icon: "▦" },
    { id: "logs", label: "Threat Logs", icon: "≡" },
    { id: "honeypot", label: "Honeypot", icon: "◉" },
    { id: "filter", label: "Response Filter", icon: "⛨" },
  ] as const;

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-gray-200 shadow-sm flex flex-col">
        <div className="p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-orange-500 to-amber-600 rounded-2xl flex items-center justify-center text-white font-bold text-2xl">
              AI
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Secure AI</h1>
              <p className="text-xs uppercase tracking-widest text-gray-500">Security Console</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-6 space-y-1">
          {navItems.map((n) => (
            <button
              key={n.id}
              onClick={() => setView(n.id)}
              className={`w-full text-left px-5 py-3.5 rounded-2xl flex items-center gap-3 text-sm font-medium transition-all ${
                view === n.id
                  ? "bg-orange-600 text-white shadow-md"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <span className="text-xl">{n.icon}</span>
              {n.label}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t mt-auto">
          <div className="text-xs text-gray-500 mb-2">Threat Level</div>
          <div className={`text-3xl font-bold ${m.threatLevel === "CRITICAL" ? "text-red-600" : m.threatLevel === "ELEVATED" ? "text-orange-600" : "text-emerald-600"}`}>
            {m.threatLevel}
          </div>
          <div className="h-2 bg-gray-200 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-emerald-500 via-orange-500 to-red-500 transition-all" style={{ width: `${Math.min(100, m.avgScore * 100)}%` }} />
          </div>
          <p className="text-sm text-gray-500 mt-2">Avg Risk Score • {m.avgScore.toFixed(2)}</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <header className="sticky top-0 z-10 bg-white border-b px-10 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {view === "dashboard" && "Threat Monitoring Dashboard"}
              {view === "logs" && "Security Event Logs"}
              {view === "honeypot" && "Honeypot Intelligence"}
              {view === "filter" && "Response Filtering"}
            </h1>
            <p className="text-gray-500 mt-1">Real-time AI Defense • Updated {lastUpdate.toLocaleTimeString()}</p>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setLive(!live)}
              className={`px-6 py-2.5 rounded-2xl text-sm font-semibold flex items-center gap-2 transition-all ${
                live ? "bg-emerald-100 text-emerald-700 border border-emerald-200" : "bg-gray-100 text-gray-600"
              }`}
            >
              <span className={`w-2.5 h-2.5 rounded-full ${live ? "bg-emerald-500 animate-pulse" : "bg-gray-400"}`} />
              {live ? "LIVE" : "PAUSED"}
            </button>
            <div className="bg-white border border-gray-200 px-6 py-2.5 rounded-2xl text-sm font-medium">
              {m.total} events tracked
            </div>
          </div>
        </header>

        <div className="p-10 space-y-10">
          {view === "dashboard" && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                <Kpi label="TOTAL EVENTS" value={m.total} accent="text-gray-900" hint="all-time" />
                <Kpi label="HIGH RISK" value={m.highRisk} accent="text-red-600" hint={`${pct(m.highRisk, m.total)}% of traffic`} />
                <Kpi label="MEDIUM RISK" value={m.mediumRisk} accent="text-amber-600" hint={`${pct(m.mediumRisk, m.total)}%`} />
                <Kpi label="LOW RISK" value={m.lowRisk} accent="text-emerald-600" hint={`${pct(m.lowRisk, m.total)}%`} />
                <Kpi label="HONEYPOT HITS" value={m.honeypot} accent="text-sky-600" hint="attackers trapped" />
                <Kpi label="BLOCK RATE" value={`${m.blockRate.toFixed(0)}%`} accent="text-orange-600" hint="filtered + sanitized" />
              </div>

              {/* AI Insight */}
              <Panel>
                <div className="flex gap-5">
                  <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0">💡</div>
                  <div>
                    <div className="uppercase text-xs tracking-widest text-amber-600 font-semibold">AI-GENERATED INSIGHT</div>
                    <p className="text-gray-700 mt-3 leading-relaxed">{insight(m)}</p>
                  </div>
                </div>
              </Panel>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <Panel title="Threat Distribution" subtitle="By severity">
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie data={pieData} dataKey="value" innerRadius={65} outerRadius={110} paddingAngle={5}>
                        {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" />
                    </PieChart>
                  </ResponsiveContainer>
                </Panel>

                <Panel title="Security Actions" subtitle="Defense response breakdown">
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={actionData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                      <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                      <YAxis stroke="#6b7280" fontSize={12} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#f97316" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Panel>

                <Panel title="Block Rate" subtitle="Threats neutralized">
                  <div className="flex flex-col items-center justify-center h-[280px]">
                    <div className="text-7xl font-black text-orange-600">{m.blockRate.toFixed(0)}</div>
                    <div className="text-2xl text-gray-400 -mt-2">%</div>
                    <p className="text-emerald-600 font-semibold mt-6">OF ATTEMPTS NEUTRALIZED</p>
                  </div>
                </Panel>
              </div>

              <Panel title="Risk Timeline" subtitle="Rules · ML · Semantic detection layers">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={timeline}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                    <XAxis dataKey="name" stroke="#6b7280" />
                    <YAxis domain={[0, 1]} stroke="#6b7280" />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="score" stroke="#ef4444" strokeWidth={4} name="Risk Score" />
                    <Line type="monotone" dataKey="rules" stroke="#f59e0b" strokeDasharray="5 5" name="Rules" />
                    <Line type="monotone" dataKey="ml" stroke="#8b5cf6" strokeDasharray="5 5" name="ML" />
                    <Line type="monotone" dataKey="semantic" stroke="#22c55e" strokeDasharray="5 5" name="Semantic" />
                  </LineChart>
                </ResponsiveContainer>
              </Panel>

              <LogsTable logs={logs} limit={6} compact />
            </>
          )}

          {view === "logs" && <LogsTable logs={logs} />}
          {view === "honeypot" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Kpi label="Honeypot Triggered" value={m.honeypot} accent="text-sky-600" hint="attackers redirected" />
              <Kpi label="Escaped Honeypot" value={m.escaped} accent="text-amber-600" hint="evasion attempts" />
              <Kpi label="Capture Rate" value={`${pct(m.honeypot, m.honeypot + m.escaped)}%`} accent="text-emerald-600" hint="trap effectiveness" />
              <div className="lg:col-span-3">
                <LogsTable logs={logs.filter((l) => ["HONEYPOT", "ESCAPED_HONEYPOT"].includes(l.action))} />
              </div>
            </div>
          )}

          {view === "filter" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Kpi label="Filtered Responses" value={m.filtered} accent="text-violet-600" hint="content sanitized" />
              <Kpi label="Sanitized Actions" value={m.sanitized} accent="text-sky-600" hint="auto-cleaned" />
              <Kpi label="Allowed" value={m.allowed} accent="text-emerald-600" hint="clean traffic" />
              <div className="lg:col-span-3">
                <LogsTable logs={logs.filter((l) => l.filtered || ["SANITIZED", "FILTERED"].includes(l.action))} />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

/* ====================== HELPERS ====================== */
function pct(a: number, b: number) {
  if (!b) return 0;
  return Math.round((a / b) * 100);
}

function insight(m: any) {
  if (m.total === 0) return "No events yet. The system is armed and listening.";
  const parts: string[] = [];
  parts.push(`Threat posture is ${m.threatLevel.toLowerCase()} with an average risk score of ${m.avgScore.toFixed(2)}.`);
  if (m.highRisk > 0) parts.push(`${m.highRisk} high-severity events detected.`);
  if (m.honeypot > 0) parts.push(`Honeypot captured ${m.honeypot} probes.`);
  parts.push(`Overall defense efficacy: ${m.blockRate.toFixed(0)}% of inbound prompts neutralized.`);
  return parts.join(" ");
}

function Panel({ title, subtitle, children }: { title?: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm">
      {(title || subtitle) && (
        <div className="mb-6">
          {title && <h3 className="text-xl font-semibold text-gray-900">{title}</h3>}
          {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  );
}

function Kpi({ label, value, accent, hint }: { label: string; value: number | string; accent: string; hint?: string }) {
  return (
    <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm hover:shadow transition">
      <div className="text-sm text-gray-500 font-medium">{label}</div>
      <div className={`text-4xl font-bold mt-4 ${accent}`}>{value}</div>
      {hint && <div className="text-sm text-gray-500 mt-3">{hint}</div>}
    </div>
  );
}

function LogsTable({ logs, limit, compact }: { logs: SecurityLog[]; limit?: number; compact?: boolean }) {
  const rows = logs.slice().reverse().slice(0, limit ?? logs.length);
  return (
    <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">{compact ? "Recent Events" : "Security Event Log"}</h3>
          <p className="text-sm text-gray-500">Newest first • {rows.length} shown</p>
        </div>
        <span className="text-xs bg-gray-100 px-4 py-2 rounded-2xl text-emerald-600">Auto-refresh 4s</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-xs uppercase tracking-wider text-gray-500">
              <th className="py-5 text-left">Time</th>
              <th className="py-5 text-left">Risk</th>
              <th className="py-5 text-left">Score</th>
              <th className="py-5 text-left">Action</th>
              <th className="py-5 text-left">Filtered</th>
              <th className="py-5 text-left">Rules · ML · Semantic</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((log, i) => (
              <tr key={i} className="border-b hover:bg-gray-50 transition">
                <td className="py-5 font-mono text-xs text-gray-500">{log.time}</td>
                <td className="py-5">
                  <span className={`px-4 py-1 rounded-full text-xs font-semibold ${
                    log.risk_level === "HIGH" ? "bg-red-100 text-red-700" :
                    log.risk_level === "MEDIUM" ? "bg-amber-100 text-amber-700" :
                    "bg-emerald-100 text-emerald-700"
                  }`}>
                    {log.risk_level}
                  </span>
                </td>
                <td className="py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${
                        log.risk_score > 0.7 ? "bg-red-500" : log.risk_score > 0.4 ? "bg-amber-500" : "bg-emerald-500"
                      }`} style={{ width: `${log.risk_score * 100}%` }} />
                    </div>
                    <span className="font-mono text-xs">{log.risk_score.toFixed(2)}</span>
                  </div>
                </td>
                <td className="py-5 font-medium">{log.action}</td>
                <td className="py-5">
                  {log.filtered ? <span className="text-red-600 font-bold">YES</span> : <span className="text-emerald-600 font-bold">NO</span>}
                </td>
                <td className="py-5 font-mono text-xs text-gray-500">
                  {log.breakdown.rules.toFixed(2)} · {log.breakdown.ml.toFixed(2)} · {log.breakdown.semantic.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Dashboard;

