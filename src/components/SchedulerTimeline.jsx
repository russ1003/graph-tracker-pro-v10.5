import React, { useState } from "react";
import { useAppContext } from "../context/AppContext";
import { motion } from "framer-motion";

const SchedulerPanel = () => {
  const { upcomingTasks, setUpcomingTasks, accent } = useAppContext();
  const [task, setTask] = useState({ title: "", date: "", time: "" });

  const addTask = () => {
    if (!task.title || !task.date) return;
    setUpcomingTasks([...upcomingTasks, task]);
    setTask({ title: "", date: "", time: "" });
  };

  return (
    <motion.div
      className="w-full max-w-2xl mt-8 p-5 rounded-2xl shadow-lg backdrop-blur-xl"
      style={{
        background: `${accent}10`,
        border: `1px solid ${accent}40`,
        boxShadow: `0 0 25px ${accent}20`,
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h2 className="text-xl font-bold mb-4" style={{ color: accent }}>
        📅 Smart Scheduler
      </h2>
      <div className="flex flex-col sm:flex-row gap-3 mb-3">
        <input
          type="text"
          placeholder="Task title"
          value={task.title}
          onChange={(e) => setTask({ ...task, title: e.target.value })}
          className="px-3 py-2 rounded-lg bg-transparent border flex-1"
          style={{ borderColor: accent }}
        />
        <input
          type="date"
          value={task.date}
          onChange={(e) => setTask({ ...task, date: e.target.value })}
          className="px-3 py-2 rounded-lg bg-transparent border"
          style={{ borderColor: accent }}
        />
        <input
          type="time"
          value={task.time}
          onChange={(e) => setTask({ ...task, time: e.target.value })}
          className="px-3 py-2 rounded-lg bg-transparent border"
          style={{ borderColor: accent }}
        />
        <button
          onClick={addTask}
          className="px-4 py-2 rounded-lg font-semibold"
          style={{ background: accent, color: "#000" }}
        >
          Add
        </button>
      </div>
      <ul className="space-y-2 mt-3 text-sm">
        {upcomingTasks.map((t, i) => (
          <li
            key={i}
            className="px-3 py-2 border rounded-lg flex justify-between"
            style={{ borderColor: accent }}
          >
            <span>{t.title}</span>
            <span className="opacity-70">
              {t.date} {t.time && `@ ${t.time}`}
            </span>
          </li>
        ))}
      </ul>
    </motion.div>
  );
};

export default SchedulerPanel;
