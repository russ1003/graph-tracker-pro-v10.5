import React from "react";
import { useAppContext } from "../context/AppContext";
import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const AISummaryPanel = () => {
  const { insights, logs, aiMood, efficiency, consistency, accent } =
    useAppContext();

  // Generate trend dataset from logs
  const data = logs.map((log, i) => ({
    name: log.date || `Day ${i + 1}`,
    hours: log.hours || 0,
  }));

  return (
    <motion.div
      className="w-full max-w-4xl mt-10 p-6 rounded-2xl backdrop-blur-xl shadow-lg"
      style={{
        background: `${accent}10`,
        border: `1px solid ${accent}40`,
        boxShadow: `0 0 25px ${accent}20`,
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <h2
        className="text-2xl font-bold mb-6 text-center tracking-wide"
        style={{ color: accent }}
      >
        🤖 AI Insight Summary
      </h2>

      {/* Mood + Performance Header */}
      <div className="text-center mb-8">
        <p className="text-lg opacity-80">Current Mood:</p>
        <h3
          className="text-3xl font-bold mb-3"
          style={{
            color:
              aiMood.includes("motivated") ? "#00ffcc" : aiMood.includes("low") ? "#ff6b6b" : accent,
          }}
        >
          {aiMood}
        </h3>
        <div className="flex justify-center gap-6 text-sm opacity-80">
          <div>Efficiency: <span style={{ color: accent }}>{efficiency}%</span></div>
          <div>Consistency: <span style={{ color: accent }}>{consistency}%</span></div>
        </div>
      </div>

      {/* Chart */}
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={`${accent}30`} />
            <XAxis dataKey="name" stroke={accent} tick={{ fill: "#999" }} />
            <YAxis stroke={accent} />
            <Tooltip
              contentStyle={{
                background: "#111",
                border: `1px solid ${accent}`,
                borderRadius: "10px",
              }}
              labelStyle={{ color: accent }}
            />
            <Line
              type="monotone"
              dataKey="hours"
              stroke={accent}
              strokeWidth={2}
              dot={{ fill: accent }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Insight List */}
      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-3" style={{ color: accent }}>
          💬 Key Insights
        </h3>
        <ul className="space-y-2 text-sm opacity-90">
          {insights.map((item, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="px-3 py-2 rounded-md border"
              style={{ borderColor: accent, background: `${accent}10` }}
            >
              <strong>{item.label}</strong>: {item.value}
            </motion.li>
          ))}
          {insights.length === 0 && (
            <li className="opacity-60 italic">No data yet. Track logs to generate insights.</li>
          )}
        </ul>
      </div>

      {/* Footer Summary */}
      <div className="text-center mt-8 text-sm opacity-70">
        <p>
          The AI summary adapts as your logs grow — analyzing efficiency,
          patterns, and tone over time.
        </p>
      </div>
    </motion.div>
  );
};

export default AISummaryPanel;
