// src/components/MacrosPanel.jsx
import React from "react";
import { motion } from "framer-motion";
import { useAppContext } from "../context/AppContext";

const MacrosPanel = () => {
  const { macros = [] } = useAppContext() || {};

  return (
    <motion.div
      className="p-6 rounded-2xl bg-gray-900/40 border border-gray-700/40 shadow-lg text-gray-100"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="text-xl font-bold mb-4 text-cyan-400">🎛 Macros</h2>
      {macros.length === 0 ? (
        <p className="text-gray-400">No macros available yet.</p>
      ) : (
        <ul className="space-y-2">
          {macros.map((m, i) => (
            <li key={i} className="bg-gray-800/60 p-2 rounded-md">
              <span className="font-medium text-cyan-300">{m.name}</span>
              <span className="text-gray-400 text-sm ml-2">
                ({m.triggers?.join(", ") || "no triggers"})
              </span>
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  );
};

export default MacrosPanel;
