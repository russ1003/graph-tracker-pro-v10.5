// src/components/HeatmapPanel.jsx
import React, { useContext, useMemo } from "react";
import { AppContext } from "../context/AppContext";
import { motion } from "framer-motion";
import { eachDayOfInterval, startOfMonth, endOfMonth, format } from "date-fns";

const HeatmapPanel = () => {
  const { logs } = useContext(AppContext);

  const currentMonth = new Date();
  const days = useMemo(
    () => eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) }),
    [currentMonth]
  );

  const getHoursForDate = (date) => {
    const d = format(date, "yyyy-MM-dd");
    const entry = logs.find((l) => l.date === d);
    return entry ? entry.totalHours || 0 : 0;
  };

  const getColor = (hours) => {
    if (hours === 0) return "bg-gray-800";
    if (hours < 4) return "bg-red-500/50";
    if (hours < 8) return "bg-yellow-400/60";
    return "bg-green-400/70";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="p-4 bg-gray-900/40 rounded-2xl shadow-[0_0_10px_var(--accent)]"
    >
      <h2 className="text-lg font-semibold text-[var(--accent)] mb-3">
        🗓️ Session Heatmap
      </h2>
      <div className="grid grid-cols-7 gap-1 text-xs">
        {days.map((day) => {
          const hours = getHoursForDate(day);
          return (
            <motion.div
              key={day.toISOString()}
              title={`${format(day, "MMM d")}: ${hours}h`}
              className={`aspect-square rounded-md ${getColor(hours)} flex items-center justify-center text-[0.7rem]`}
              whileHover={{ scale: 1.1 }}
            >
              {format(day, "d")}
            </motion.div>
          );
        })}
      </div>
      <p className="text-xs text-gray-400 mt-3 text-center">
        {format(currentMonth, "MMMM yyyy")}
      </p>
    </motion.div>
  );
};

export default HeatmapPanel;
