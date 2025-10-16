// VisualDashboard.jsx - upgraded charts and neon styling
import React from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, BarChart, Bar } from "recharts";
import { useData } from "../context/DataContext";

export default function VisualDashboard() {
  const { state } = useData();
  const rows = state.logs.slice(0, 30).reverse();

  const data = rows.map(r => ({
    date: r.date,
    hours: ((r.computed && r.computed.totalMinutes) || 0) / 60,
    pay: (r.computed && r.computed.totalPay) || 0,
  }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4">
        <div className="bg-gradient-to-r from-slate-900/60 to-slate-800/40 p-4 rounded neon-panel border border-slate-700">
          <div className="flex items-center justify-between">
            <h3 className="text-cyan-300">Hours Trend</h3>
            <div className="text-sm text-gray-400">Last {data.length} days</div>
          </div>
          <div style={{ width: "100%", height: 220 }}>
            <ResponsiveContainer>
              <LineChart data={data}>
                <XAxis dataKey="date" tick={{ fill: "#94a3b8" }} />
                <YAxis tick={{ fill: "#94a3b8" }} />
                <Tooltip />
                <Line type="monotone" dataKey="hours" stroke="#00E5FF" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-800/60 p-4 rounded border border-slate-700">
          <h3 className="text-cyan-300">Earnings Bar</h3>
          <div style={{ width: "100%", height: 200 }}>
            <ResponsiveContainer>
              <BarChart data={data}>
                <XAxis dataKey="date" tick={{ fill: "#94a3b8" }} />
                <YAxis tick={{ fill: "#94a3b8" }} />
                <Tooltip />
                <Bar dataKey="pay" fill="#B388FF" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
