// src/components/DockedSidebar.jsx
import React from "react";
import { Clock, BarChart2, Settings, Zap, Menu } from "lucide-react";
import { useAppContext } from "../context/AppContext";

export default function DockedSidebar() {
  const { currentPanel, setCurrentPanel, state } = useAppContext();

  const items = [
    { id: "timer", icon: Clock, label: "Tracker" },
    { id: "dashboard", icon: BarChart2, label: "Dashboard" },
    { id: "insights", icon: Zap, label: "Insights" },
    { id: "settings", icon: Settings, label: "Settings" },
  ];

  return (
    <aside className="hidden lg:flex flex-col items-center py-6 space-y-4 bg-[#020a12]/80 backdrop-blur-md border-r border-slate-800 fixed left-0 top-0 h-screen w-20 z-40">
      <div className="text-2xl font-bold text-accent" style={{ color: "var(--accent-color)" }}>G</div>

      <div className="flex-1 flex flex-col items-center gap-3 mt-6">
        {items.map(({ id, icon: Icon }) => {
          const active = currentPanel === id;
          return (
            <button
              key={id}
              onClick={() => setCurrentPanel(id)}
              className={`w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-150 ${active ? "accent-active" : "hover:bg-[#041017]"} btn-accent`}
              style={active ? { color: "var(--accent-color)" } : { color: "var(--muted)" }}
              title={id}
            >
              <Icon size={18} />
            </button>
          );
        })}
      </div>

      <div className="mb-3 text-xs text-slate-400">{state?.user?.name ?? "You"}</div>
    </aside>
  );
}
