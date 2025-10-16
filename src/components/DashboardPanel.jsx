// src/components/DashboardPanel.jsx
import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useAppContext } from "../context/AppContext";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Download } from "lucide-react";

const DashboardPanel = () => {
  const ctx = useAppContext();
  const { logs = [], kpis = {}, pushNotif, accent = "#00ffff", forecast } = ctx;

  const [range, setRange] = useState("week");
  const [view, setView] = useState("hours");

  // filter logs by range
  const filtered = useMemo(() => {
    const now = new Date();
    const cutoff = new Date();
    if (range === "week") cutoff.setDate(now.getDate() - 7);
    if (range === "month") cutoff.setMonth(now.getMonth() - 1);
    if (range === "year") cutoff.setFullYear(now.getFullYear() - 1);
    return logs.filter((l) => new Date(l.date) >= cutoff);
  }, [logs, range]);

  const chartData = useMemo(() => filtered.map((l) => ({ name: l.date, Hours: ((l.duration || 0) / 60).toFixed(2), Income: l.income || 0 })), [filtered]);

  const handleExport = () => {
    if (!logs || logs.length === 0) return pushNotif("No data to export", "error");
    const header = "Date,Duration,Income,Note\n";
    const rows = logs.map((l) => `${l.date},${l.duration || 0},${l.income || 0},${(l.note || "").replace(/,/g, "")}`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `dashboard_${range}.csv`;
    a.click();
    pushNotif("Dashboard exported", "success");
  };

  // forecast summary (attempt sync)
  const [forecastResult, setForecastResult] = useState(null);
  useEffect(() => {
    (async () => {
      try {
        if (typeof forecast === "function") {
          const res = await forecast(filtered);
          setForecastResult(res);
        }
      } catch (e) {
        setForecastResult(null);
      }
    })();
  }, [filtered, forecast]);

  const glow = `0 0 22px ${accent}28`;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="p-6 rounded-2xl bg-gray-900/80" style={{ boxShadow: glow }}>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">📊 Dashboard</h2>
        <div className="flex items-center gap-2">
          <select value={range} onChange={(e) => setRange(e.target.value)} className="input-neon">
            <option value="week">Week</option>
            <option value="month">Month</option>
            <option value="year">Year</option>
          </select>
          <select value={view} onChange={(e) => setView(e.target.value)} className="input-neon">
            <option value="hours">Hours</option>
            <option value="income">Income</option>
            <option value="efficiency">Efficiency</option>
          </select>
          <button className="p-2 bg-gray-800 rounded" onClick={handleExport} title="Export CSV"><Download className="w-4 h-4" /></button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        <KPI label="Total Hours" value={`${kpis.totalHours ?? 0} hrs`} accent={accent} />
        <KPI label="Avg/day" value={`${(kpis.avgPerDay || 0)} min`} accent={accent} />
        <KPI label="Overtime" value={`${Math.round((kpis.totalOvertime || 0) / 60 * 100) / 100} hrs`} accent={accent} />
        <KPI label="Gross Income" value={`${(kpis.grossIncome || 0).toLocaleString()}`} accent={accent} />
        <KPI label="Net Income" value={`${(kpis.netIncome || 0).toLocaleString()}`} accent={accent} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-3 rounded-xl bg-gray-800/60">
          <h4 className="text-sm mb-2 text-gray-300">Trend</h4>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="gA" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={accent} stopOpacity={0.8} />
                  <stop offset="95%" stopColor={accent} stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" />
              <YAxis />
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <Tooltip />
              <Area type="monotone" dataKey={view === "income" ? "Income" : "Hours"} stroke={accent} fill="url(#gA)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="p-3 rounded-xl bg-gray-800/60">
          <h4 className="text-sm mb-2 text-gray-300">AI Insights</h4>
          <div className="space-y-2">
            {ctx.aiInsights && ctx.aiInsights.slice(-5).reverse().map((i, idx) => (
              <div key={idx} className="p-2 rounded bg-gray-900/40 text-sm">{i.date} — {i.text}</div>
            ))}
          </div>

          {forecastResult && (
            <div className="mt-3 text-sm text-gray-300">
              🔮 Forecast: <strong>{forecastResult.nextCutoff || forecastResult.trend || "—"}</strong>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const KPI = ({ label, value, accent }) => (
  <div className="p-3 rounded-xl metric-card text-center">
    <div className="text-xs text-gray-400">{label}</div>
    <div className="text-lg font-semibold" style={{ color: accent }}>{value}</div>
  </div>
);

export default DashboardPanel;
