// src/components/BreakdownPanel.jsx
import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useAppContext } from "../context/AppContext";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { Download, Filter } from "lucide-react";

const BreakdownPanel = () => {
  const ctx = useAppContext();
  const { logs = [], kpis = {}, pushNotif, accent = "#00ffff", deductions = [] } = ctx;

  const [range, setRange] = useState("month");
  const [filter, setFilter] = useState("all");

  // filtered logs based on range & filter
  const filtered = useMemo(() => {
    const now = new Date();
    const cutoff = new Date();
    if (range === "week") cutoff.setDate(now.getDate() - 7);
    if (range === "month") cutoff.setMonth(now.getMonth() - 1);
    if (range === "year") cutoff.setFullYear(now.getFullYear() - 1);
    let arr = logs.filter((l) => new Date(l.date) >= cutoff);
    if (filter === "main") arr = arr.filter((l) => l.rateType !== "freelance");
    if (filter === "freelance") arr = arr.filter((l) => l.rateType === "freelance");
    if (filter === "deductions") arr = arr.filter((l) => (l.deduction || 0) > 0);
    return arr;
  }, [logs, range, filter]);

  const chartData = useMemo(() => filtered.map((l) => ({ date: l.date, Hours: ((l.duration || 0) / 60).toFixed(2) })), [filtered]);

  const handleExport = () => {
    if (!logs || logs.length === 0) return pushNotif("No logs to export", "error");
    const header = "Date,Duration(min),Income,Deduction,Type,Note\n";
    const rows = logs.map((l) => `${l.date},${l.duration || 0},${l.income || 0},${l.deduction || 0},${l.rateType || ""},${(l.note || "").replace(/,/g, "")}`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `breakdown_${range}.csv`;
    a.click();
    pushNotif("📤 Exported breakdown CSV", "success");
  };

  const glow = `0 0 20px ${accent}22`;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} style={{ boxShadow: glow }} className="p-6 rounded-2xl bg-gray-900/70">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold" style={{ color: accent }}>Breakdown</h2>
        <div className="flex items-center gap-2">
          <select value={range} onChange={(e) => setRange(e.target.value)} className="input-neon">
            <option value="week">Week</option>
            <option value="month">Month</option>
            <option value="year">Year</option>
          </select>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="input-neon">
            <option value="all">All</option>
            <option value="main">Main</option>
            <option value="freelance">Freelance</option>
            <option value="deductions">With Deductions</option>
          </select>
          <button className="p-2 bg-gray-800 rounded" onClick={handleExport} title="Export CSV"><Download className="w-4 h-4" /></button>
        </div>
      </div>

      {/* Summary formula cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <Card label="Total Hours" value={`${kpis.totalHours ?? 0} hrs`} accent={accent} />
        <Card label="Overtime" value={`${Math.round((kpis.totalOvertime || 0) / 60 * 100) / 100} hrs`} accent={accent} />
        <Card label="Gross Income" value={`${(kpis.grossIncome || 0).toLocaleString()}`} accent={accent} />
        <Card label="Net Income" value={`${(kpis.netIncome || 0).toLocaleString()}`} accent={accent} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-3 rounded-lg bg-gray-800/50">
          <table className="w-full text-sm">
            <thead className="text-gray-400">
              <tr>
                <th className="text-left p-2">Date</th>
                <th className="text-left p-2">Hours</th>
                <th className="text-left p-2">Income</th>
                <th className="text-left p-2">Deduction</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && <tr><td colSpan={4} className="p-3 text-gray-400">No logs for this range.</td></tr>}
              {filtered.map((l, i) => (
                <tr key={l.id || i} className="border-t border-gray-800">
                  <td className="p-2">{l.date}</td>
                  <td className="p-2">{((l.duration || 0) / 60).toFixed(2)}</td>
                  <td className="p-2">{(l.income || 0).toLocaleString()}</td>
                  <td className="p-2 text-red-300">{(l.deduction || 0).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-3 rounded-lg bg-gray-800/50">
          <h4 className="text-sm text-gray-300 mb-2">Chart</h4>
          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="date" stroke="#aaa" />
                <YAxis stroke="#aaa" />
                <Tooltip />
                <Bar dataKey="Hours" fill={accent} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const Card = ({ label, value, accent }) => (
  <div className="p-3 rounded-lg metric-card">
    <div className="text-xs text-gray-400">{label}</div>
    <div className="text-lg font-semibold" style={{ color: accent }}>{value}</div>
  </div>
);

export default BreakdownPanel;
