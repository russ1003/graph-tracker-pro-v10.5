import React from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";

export default function AnalyticsPanel() {
  const dailyData = [
    { day: "Mon", hours: 8, ot: 1, income: 500 },
    { day: "Tue", hours: 9, ot: 2, income: 600 },
    { day: "Wed", hours: 7.5, ot: 0, income: 450 },
    { day: "Thu", hours: 8, ot: 1, income: 500 },
    { day: "Fri", hours: 10, ot: 3, income: 700 },
  ];

  const COLORS = ["#06b6d4", "#9333ea", "#14b8a6", "#f59e0b"];

  return (
    <div className="text-gray-200 space-y-6">
      <h2 className="text-xl font-semibold text-cyan-400">Visual Analytics Dashboard</h2>

      {/* Line Chart */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
        <h3 className="text-sm text-gray-400 mb-2">Work Hours Trend</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={dailyData}>
            <XAxis dataKey="day" stroke="#64748b" />
            <YAxis stroke="#64748b" />
            <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#22d3ee" }} />
            <Line type="monotone" dataKey="hours" stroke="#22d3ee" strokeWidth={2} />
            <Line type="monotone" dataKey="ot" stroke="#9333ea" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Bar Chart */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
        <h3 className="text-sm text-gray-400 mb-2">Daily Income</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={dailyData}>
            <XAxis dataKey="day" stroke="#64748b" />
            <YAxis stroke="#64748b" />
            <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#22d3ee" }} />
            <Bar dataKey="income" fill="#22d3ee" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Pie Chart */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
        <h3 className="text-sm text-gray-400 mb-2">Time Distribution</h3>
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={[
                { name: "Regular", value: 75 },
                { name: "OT", value: 15 },
                { name: "Breaks", value: 5 },
                { name: "Night Shift", value: 5 },
              ]}
              cx="50%" cy="50%" outerRadius={80} fill="#06b6d4" dataKey="value"
              label={({ name, value }) => `${name} ${value}%`}
            >
              {COLORS.map((c, i) => <Cell key={i} fill={c} />)}
            </Pie>
            <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#22d3ee" }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
