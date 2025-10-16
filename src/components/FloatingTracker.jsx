// src/components/FloatingTracker.jsx
import React from "react";
import { useAppContext } from "../context/AppContext";
import { Play, Pause, Square } from "lucide-react";

export default function FloatingTracker() {
  const { state, timerAPI } = useAppContext();
  const { timerRunning, totalTime } = state;

  if (!timerAPI) return null;

  const formatTime = (ms) => {
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    return `${h}h ${m}m ${s}s`;
  };

  return (
    <div className="fixed bottom-6 right-6 bg-[#04121e]/90 backdrop-blur-md border border-slate-700 rounded-xl px-4 py-2 flex items-center gap-3 shadow-lg z-50">
      <span className="text-cyan-300 font-mono text-sm">{formatTime(totalTime || 0)}</span>
      {timerRunning ? (
        <button onClick={timerAPI.pause} className="text-yellow-400 hover:text-yellow-300">
          <Pause size={16} />
        </button>
      ) : (
        <button onClick={timerAPI.start} className="text-green-400 hover:text-green-300">
          <Play size={16} />
        </button>
      )}
      <button onClick={timerAPI.stop} className="text-red-400 hover:text-red-300">
        <Square size={16} />
      </button>
    </div>
  );
}
