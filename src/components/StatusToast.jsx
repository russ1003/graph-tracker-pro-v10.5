// src/components/StatusToast.jsx
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function StatusToast() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handler = (e) => {
      const { message, type = "info", duration = 3000 } = e.detail || {};
      const id = Date.now();
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    };
    window.addEventListener("toast", handler);
    return () => window.removeEventListener("toast", handler);
  }, []);

  const colors = {
    success: "border-cyan-400 text-cyan-300",
    error: "border-red-500 text-red-400",
    warning: "border-yellow-400 text-yellow-300",
    info: "border-slate-600 text-slate-300",
  };

  return (
    <div className="fixed bottom-4 right-4 z-[9999] space-y-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3 }}
            className={`px-4 py-2 rounded-xl bg-[#07121f]/90 backdrop-blur-sm border ${colors[t.type] || colors.info} shadow-lg`}
          >
            <div className="text-sm">{t.message}</div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
