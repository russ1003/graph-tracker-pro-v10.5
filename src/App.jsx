import React, { Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { motion } from "framer-motion";

import TopNav from "./components/TopNav";
import DashboardPanel from "./components/DashboardPanel";
import BreakdownPanel from "./components/BreakdownPanel";
import TrackerPanel from "./components/TrackerPanel";
import SettingsPanel from "./components/SettingsPanel";
import { useAppContext } from "./context/AppContext";

const App = () => {
  const { accent, theme } = useAppContext();

  return (
    <motion.div
      className={`min-h-screen flex flex-col items-center justify-start transition-all duration-500 ${
        theme === "dark"
          ? "bg-gradient-to-br from-gray-900 via-black to-gray-800 text-white"
          : "bg-gradient-to-br from-gray-50 to-white text-gray-800"
      }`}
      style={{
        boxShadow: `inset 0 0 30px ${accent}30`,
      }}
    >
      {/* 🌐 Top Navigation */}
      <TopNav />

      {/* 🚦 Routes */}
      <main className="w-full max-w-5xl p-4 md:p-6 lg:p-8 mt-4">
        <Suspense fallback={<div className="text-center">Loading...</div>}>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route path="/dashboard" element={<DashboardPanel />} />
            <Route path="/breakdown" element={<BreakdownPanel />} />
            <Route path="/tracker" element={<TrackerPanel />} />
            <Route path="/settings" element={<SettingsPanel />} />
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </Routes>
        </Suspense>
      </main>
    </motion.div>
  );
};

export default App;
