import React from "react";
import { useAppContext } from "../context/AppContext";
import { motion, AnimatePresence } from "framer-motion";

const NotificationEngine = () => {
  const { notifications, accent } = useAppContext();

  return (
    <div className="fixed top-4 right-4 z-50 space-y-3">
      <AnimatePresence>
        {notifications.map((n) => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.4 }}
            className="p-3 rounded-xl shadow-md text-sm font-medium"
            style={{
              background: `${accent}15`,
              border: `1px solid ${accent}40`,
              color: "#fff",
              backdropFilter: "blur(12px)",
            }}
          >
            {n.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default NotificationEngine;
