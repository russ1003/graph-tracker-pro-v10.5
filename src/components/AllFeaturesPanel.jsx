// src/components/AllFeaturesPanel.jsx
import React from "react";
import { useAppContext } from "../context/AppContext";
import { motion } from "framer-motion";

const features = [
  { category: "System", name: "AppContext Global Store", key: "core" },
  { category: "System", name: "Macro Manager", key: "macros" },
  { category: "System", name: "Shortcut Runner", key: "shortcuts" },
  { category: "Analytics", name: "Breakdown + Dashboard", key: "dashboard" },
  { category: "Automation", name: "Smart Notifications", key: "notifications" },
  { category: "UI", name: "Accent Glow + Theme", key: "theme" },
  { category: "Data", name: "Auto Backup + Forecast", key: "backup" },
  { category: "Upcoming", name: "Voice Commands", key: "voice" },
  { category: "Upcoming", name: "AI Summarizer", key: "ai" },
];

export default function AllFeaturesPanel() {
  const { state } = useAppContext();
  return (
    <motion.div
      className="p-6 min-h-screen bg-[#020c15] text-slate-100"
      initial={{ opacity: 0.8, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h2 className="text-2xl font-semibold text-accent-glow mb-4 text-center">All Features</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {features.map((f, i) => (
          <motion.div
            key={i}
            whileHover={{ scale: 1.02 }}
            className="neon-card p-3 rounded-xl flex items-center justify-between"
          >
            <div>
              <div className="text-sm font-semibold">{f.name}</div>
              <div className="text-xs text-slate-500">{f.category}</div>
            </div>
            <div className={`text-sm font-semibold ${f.category === "Upcoming" ? "text-yellow-400" : "text-green-400"}`}>
              {f.category === "Upcoming" ? "⚙️ Planned" : "✅ Active"}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
