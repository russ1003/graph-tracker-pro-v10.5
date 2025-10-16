// src/components/YearSummaryPanel.jsx
import React, { useEffect, useState } from "react";
import { yearlyRollup } from "../utils/forecastEngine";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { motion } from "framer-motion";

export default function YearSummaryPanel({ yearProp }) {
  const year = yearProp || new Date().getFullYear();
  const [months, setMonths] = useState([]);
  const [thirteenth, setThirteenth] = useState(0);

  useEffect(() => {
    // Expect logs in window.__APP_LOGS__ or use AppContext normally — for safety we will read AppContext at parent
    // Parent DashboardPanel passes logs/monthly if desired. This component receives data via props in that case.
    // If parent doesn't pass, it's safe to render blank until feed.
  }, [year]);

  // Accept optional prop injection from parent: parent may call yearlyRollup(logs, year) and pass months/thirteenth
  // But to keep this self-contained we will expose setMonths and setThirteenth via effect in parent.

  return (
    <motion.div initial={{ opacity: 0.95 }} animate={{ opacity: 1 }} className="neon-card p-4 rounded-xl">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-[var(--accent)]">Yearly Summary — {year}</h3>
        <div className="text-sm text-slate-400">13th Month Est.</div>
      </div>

      {months && months.length ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
            <div className="p-3 neon-card">
              <div className="text-xs text-slate-400">13th Month (hrs)</div>
              <div className="text-2xl font-bold" style={{ color: "var(--accent)" }}>{thirteenth}</div>
            </div>
            <div className="p-3 neon-card">
              <div className="text-xs text-slate-400">Total Year Hours</div>
              <div className="text-2xl font-bold">{months.reduce((s,m)=>s+m.totalHours,0).toFixed(2)} hrs</div>
            </div>
            <div className="p-3 neon-card">
              <div className="text-xs text-slate-400">Active Months</div>
              <div className="text-2xl font-bold">{months.filter(m => m.totalHours>0).length}</div>
            </div>
          </div>

          <div className="p-3 bg-[#03121e] rounded-xl">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={months.map(m => ({ name: String(m.monthIndex).padStart(2,"0"), hours: m.totalHours }))}>
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip />
                <Bar dataKey="hours" fill="var(--accent)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      ) : (
        <div className="text-sm text-slate-400 p-6 text-center">No yearly data yet.</div>
      )}
    </motion.div>
  );
}
