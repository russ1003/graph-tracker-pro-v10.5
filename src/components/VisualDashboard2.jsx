// VisualDashboard2.jsx
import React from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, CartesianGrid } from "recharts";
import { useData } from "../context/DataContext";

export default function VisualDashboard2() {
  const { state } = useData();
  const data = (state.logs || []).slice(0, 20).reverse().map(l => ({
    date: l.date,
    pay: l.computed?.totalPay || 0,
    hours: (l.computed?.totalMinutes || 0) / 60
  }));

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-br from-slate-900/70 to-slate-800/40 p-4 rounded-lg neon-panel border border-slate-700">
        <div className="flex items-center justify-between">
          <h3 className="text-cyan-300 font-semibold">Visual Dashboard 2.0</h3>
        </div>

        <div style={{ height: 240 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="g1" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.6}/>
                  <stop offset="95%" stopColor="#00E5FF" stopOpacity={0.05}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: "#9CA3AF" }} />
              <YAxis tick={{ fill: "#9CA3AF" }} />
              <CartesianGrid strokeDasharray="3 3" stroke="#0f172a" />
              <Tooltip />
              <Area type="monotone" dataKey="pay" stroke="#00E5FF" fill="url(#g1)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
