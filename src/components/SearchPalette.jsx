// src/components/SearchPalette.jsx
import React, { useState, useMemo } from "react";
import { useAppContext } from "../context/AppContext";

console.log("[SearchPalette] loaded");

export default function SearchPalette({ onSelect = () => {} }) {
  const { state } = useAppContext();
  const [q, setQ] = useState("");

  const items = useMemo(() => {
    return [
      { id: "tracker", title: "Tracker" },
      { id: "dashboard", title: "Dashboard" },
      { id: "breakdown", title: "Breakdown" },
      { id: "settings", title: "Settings" },
      { id: "macros", title: "Macros" },
      { id: "journal", title: "Journal" },
    ];
  }, [state]);

  const filtered = items.filter((it) => it.title.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-700 max-w-lg">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search (Ctrl+K)" className="w-full p-2 rounded bg-slate-800 text-white" />
      <div className="mt-2">
        {filtered.map((it) => (
          <button key={it.id} onClick={() => onSelect(it)} className="block w-full text-left p-2 hover:bg-slate-800/50 rounded">
            {it.title}
          </button>
        ))}
        {filtered.length === 0 && <div className="text-sm text-slate-500 p-2">No results</div>}
      </div>
    </div>
  );
}
