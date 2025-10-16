// src/components/MacroHistory.jsx
import React from "react";
import { useAppContext } from "../context/AppContext";
import { showToast } from "../utils/toast";
import { motion } from "framer-motion";
import { PlayCircle } from "lucide-react";

export default function MacroHistory() {
  const { macros } = useAppContext();

  const runMacro = (macro) => {
    showToast(`Running macro: ${macro.name}`, "info");
  };

  return (
    <motion.div
      className="p-6 min-h-screen bg-[#020c15] text-slate-100"
      initial={{ opacity: 0.8, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="max-w-3xl mx-auto">
        <h2 className="text-xl font-semibold mb-4" style={{ color: "var(--accent-color)" }}>
          Macro History
        </h2>
        <div className="space-y-3">
          {macros.length ? (
            macros.map((m, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.02 }}
                className="p-3 bg-[#04121f] border border-slate-800 rounded-lg flex justify-between items-center accent-glow"
              >
                <div>
                  <div className="font-medium text-slate-200">{m.name}</div>
                  <div className="text-xs text-slate-500">{m.action}</div>
                </div>
                <button
                  onClick={() => runMacro(m)}
                  className="btn-accent px-3 py-2 rounded-lg border border-slate-700"
                  style={{ color: "var(--accent-color)" }}
                >
                  <PlayCircle size={18} />
                </button>
              </motion.div>
            ))
          ) : (
            <div className="text-slate-500 text-sm">No macros recorded yet.</div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
