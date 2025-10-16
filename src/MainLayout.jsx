// src/MainLayout.jsx
import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppContext } from "./context/AppContext";

import TopNav from "./components/TopNav";
import DashboardPanel from "./components/DashboardPanel";
import TrackerPanel from "./components/TrackerPanel";
import BreakdownPanel from "./components/BreakdownPanel";
import SettingsPanel from "./components/SettingsPanel";

const MainLayout = () => {
  const {
    activePanel = "tracker",
    accent = "#00ffff",
    theme = "dark",
    consoleVisible,
  } = useAppContext();

  // Apply accent to CSS variable and theme to html element (dark class)
  useEffect(() => {
    try {
      document.documentElement.style.setProperty("--accent", accent);
      // also set fallback CSS custom props for glow variants if needed
      document.documentElement.style.setProperty("--accent-opaque", `${accent}40`);
      // toggle dark class for Tailwind dark mode
      if (theme === "dark") document.documentElement.classList.add("dark");
      else document.documentElement.classList.remove("dark");
    } catch (e) {
      // silent
    }
  }, [accent, theme]);

  // Panel mapper
  const panels = {
    dashboard: <DashboardPanel />,
    tracker: <TrackerPanel />,
    breakdown: <BreakdownPanel />,
    settings: <SettingsPanel />,
  };

  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      {/* Top Navigation */}
      <header className="z-50">
        <TopNav />
      </header>

      {/* Main content - single active panel centered */}
      <main className="flex-1 flex items-start justify-center px-6 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePanel}
            initial={{ opacity: 0, y: 12, scale: 0.995 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.995 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="w-full max-w-6xl mx-auto"
            style={{
              // subtle framed container; panels themselves have their own inner styling
              borderRadius: 16,
              padding: 6,
            }}
          >
            {/* Central panel wrapper to keep consistency */}
            <div
              className="panel"
              style={{
                // panel class comes from your output.css; keep additional per-layout polish
                boxShadow: `0 10px 40px var(--accent-opaque)`,
                border: `1px solid var(--accent-opaque)`,
              }}
            >
              {panels[activePanel] || panels.tracker}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Optional floating Console indicator (if used) */}
        {consoleVisible && (
          <div
            className="fixed right-6 top-28 p-2 rounded-lg text-xs bg-black/60 backdrop-blur-md"
            style={{ border: "1px solid var(--accent-opaque)" }}
          >
            Console (Ctrl+`)
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-gray-400 py-3">
        Graph Tracker Pro • v15.1 • {theme === "dark" ? "Dark" : "Light"} mode
      </footer>
    </div>
  );
};

export default MainLayout;
