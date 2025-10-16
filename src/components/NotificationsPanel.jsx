// src/components/NotificationsPanel.jsx
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function NotificationsPanel({ events = [] }) {
  const [visible, setVisible] = useState([]);

  useEffect(() => {
    if (events.length === 0) return;
    const latest = events[events.length - 1];
    setVisible((prev) => [...prev, { ...latest, id: Date.now() }]);

    const timer = setTimeout(() => {
      setVisible((prev) => prev.slice(1));
    }, 5000);
    return () => clearTimeout(timer);
  }, [events]);

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2">
      <AnimatePresence>
        {visible.map((n) => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className={`rounded-lg px-4 py-3 shadow-lg text-sm backdrop-blur-md ${
              n.type === "warning"
                ? "bg-yellow-500/10 border border-yellow-400/40 text-yellow-300"
                : n.type === "success"
                ? "bg-green-500/10 border border-green-400/40 text-green-300"
                : n.type === "info"
                ? "bg-cyan-500/10 border border-cyan-400/40 text-cyan-300"
                : "bg-slate-700/50 border border-slate-500/30 text-gray-300"
            }`}
          >
            {n.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
