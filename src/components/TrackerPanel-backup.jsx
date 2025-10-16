import React, { useState, useEffect } from "react";
import { useAppContext } from "../context/AppContext";
import { motion, AnimatePresence } from "framer-motion";
import { saveBackup } from "../utils/backupManager";
import { forecast } from "../utils/forecastEngine";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Calendar, Play, Pause, StopCircle, Edit, Trash } from "lucide-react";

const TrackerPanel = () => {
  const {
    logs,
    setLogs,
    activeTimer,
    setActiveTimer,
    pushNotif,
    accent,
    enableSmartNotif,
    aiInsights,
    setAiInsights,
  } = useAppContext();

  const [isRunning, setIsRunning] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [manual, setManual] = useState({
    date: "",
    timeIn: "",
    timeOut: "",
    note: "",
  });
  const [editing, setEditing] = useState(null);
  const [isCompact, setIsCompact] = useState(false);

  // Update elapsed time when running
  useEffect(() => {
    let interval;
    if (isRunning) {
      interval = setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  // 🧠 AI Insight Feed Update
  useEffect(() => {
    if (logs.length > 0) {
      const todayHours = logs
        .filter((l) => l.date === new Date().toISOString().split("T")[0])
        .reduce((sum, l) => sum + (l.duration || 0), 0);
      const avg =
        logs.reduce((sum, l) => sum + (l.duration || 0), 0) / logs.length;
      const insight = {
        date: new Date().toLocaleDateString(),
        text: todayHours > avg ? "You’re working efficiently today!" : "A bit slower day — take a break.",
      };
      setAiInsights((prev) => [...prev.slice(-4), insight]);
    }
  }, [logs]);

  // 🧩 Auto Backup when logs update
  useEffect(() => {
    if (logs.length > 0) saveBackup(logs);
  }, [logs]);

  // 🕒 Start/Pause/Stop Timer
  const handleStart = () => {
    setIsRunning(true);
    setStartTime(Date.now());
    pushNotif("⏱ Timer started", "success");
  };

  const handlePause = () => {
    setIsRunning(false);
    pushNotif("⏸ Timer paused", "info");
  };

  const handleStop = () => {
    setIsRunning(false);
    const duration = Math.round((Date.now() - startTime) / 60000);
    const newLog = {
      date: new Date().toISOString().split("T")[0],
      duration,
      note: "Live tracked",
    };
    setLogs([...logs, newLog]);
    setStartTime(null);
    pushNotif("🛑 Timer stopped & logged", "success");
  };

    // 🎙️ Voice Command Handlers
  useEffect(() => {
    const handleVoiceStart = () => {
      console.log("[Voice] Start command received");
      handleStart();
    };
    const handleVoicePause = () => {
      console.log("[Voice] Pause command received");
      handlePause();
    };
    const handleVoiceStop = () => {
      console.log("[Voice] Stop command received");
      handleStop();
    };
    const handleVoiceSummarize = () => {
      console.log("[Voice] Summarize command received");
      pushNotif("🧠 Summarizing recent activity...", "info");
      if (window.__appContextRef && typeof window.__appContextRef.summarize === "function") {
        window.__appContextRef.summarize();
      }
    };

    // Attach listeners
    window.addEventListener("voiceStartTimer", handleVoiceStart);
    window.addEventListener("voicePauseTimer", handleVoicePause);
    window.addEventListener("voiceStopTimer", handleVoiceStop);
    window.addEventListener("voiceSummarize", handleVoiceSummarize);

    return () => {
      window.removeEventListener("voiceStartTimer", handleVoiceStart);
      window.removeEventListener("voicePauseTimer", handleVoicePause);
      window.removeEventListener("voiceStopTimer", handleVoiceStop);
      window.removeEventListener("voiceSummarize", handleVoiceSummarize);
    };
  }, []);


  // 🧾 Manual Log Add/Edit/Delete
  const handleAddManual = () => {
    if (!manual.date || !manual.timeIn || !manual.timeOut) return;
    const inMin = toMinutes(manual.timeIn);
    const outMin = toMinutes(manual.timeOut);
    const duration = Math.max(0, outMin - inMin);
    const newLog = { ...manual, duration };

    if (editing !== null) {
      const updated = logs.map((l, i) => (i === editing ? newLog : l));
      setLogs(updated);
      setEditing(null);
    } else setLogs([...logs, newLog]);

    setManual({ date: "", timeIn: "", timeOut: "", note: "" });
  };

  const handleEdit = (i) => {
    setManual(logs[i]);
    setEditing(i);
  };

  const handleDelete = (i) => {
    const updated = logs.filter((_, idx) => idx !== i);
    setLogs(updated);
  };

  const toMinutes = (t) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };

  // 📊 Chart Data (weekly)
  const weeklyData = logs.slice(-7).map((log) => ({
    name: log.date,
    Hours: (log.duration / 60).toFixed(1),
  }));

  // 🌈 UI / Animation
  const glow = `0 0 15px ${accent}, 0 0 30px ${accent}55`;

  return (
    <motion.div
      className="p-6 rounded-2xl bg-gray-900/70 shadow-lg text-white relative overflow-hidden"
      style={{ boxShadow: glow }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">⏱ Time Tracker</h2>
        <button
          onClick={() => setIsCompact(!isCompact)}
          className="text-sm text-gray-400 hover:text-white"
        >
          {isCompact ? "Expand" : "Compact"}
        </button>
      </div>

      {/* Compact Mode */}
      {isCompact ? (
        <motion.div
          className="flex items-center justify-center gap-4"
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
        >
          <button onClick={handleStart}>
            <Play className="text-green-400 w-6 h-6" />
          </button>
          <button onClick={handlePause}>
            <Pause className="text-yellow-400 w-6 h-6" />
          </button>
          <button onClick={handleStop}>
            <StopCircle className="text-red-400 w-6 h-6" />
          </button>
        </motion.div>
      ) : (
        <>
          {/* Live Timer */}
          <div className="flex items-center gap-3 mb-4">
            <button onClick={handleStart}>
              <Play className="text-green-400 hover:scale-110 transition" />
            </button>
            <button onClick={handlePause}>
              <Pause className="text-yellow-400 hover:scale-110 transition" />
            </button>
            <button onClick={handleStop}>
              <StopCircle className="text-red-400 hover:scale-110 transition" />
            </button>
            <span className="ml-4 text-lg font-mono">
              {Math.floor(elapsed / 3600)
                .toString()
                .padStart(2, "0")}
              :
              {Math.floor((elapsed % 3600) / 60)
                .toString()
                .padStart(2, "0")}
              :
              {(elapsed % 60).toString().padStart(2, "0")}
            </span>
          </div>

          {/* Manual Input */}
          <div className="grid grid-cols-4 gap-2 mb-4">
            <input
              type="date"
              value={manual.date}
              onChange={(e) => setManual({ ...manual, date: e.target.value })}
              className="bg-gray-800 p-2 rounded-lg"
            />
            <input
              type="time"
              value={manual.timeIn}
              onChange={(e) => setManual({ ...manual, timeIn: e.target.value })}
              className="bg-gray-800 p-2 rounded-lg"
            />
            <input
              type="time"
              value={manual.timeOut}
              onChange={(e) => setManual({ ...manual, timeOut: e.target.value })}
              className="bg-gray-800 p-2 rounded-lg"
            />
            <input
              type="text"
              placeholder="Note"
              value={manual.note}
              onChange={(e) => setManual({ ...manual, note: e.target.value })}
              className="bg-gray-800 p-2 rounded-lg"
            />
          </div>

          <button
            onClick={handleAddManual}
            className="bg-blue-500 px-4 py-2 rounded-lg hover:bg-blue-600 transition"
          >
            {editing !== null ? "Update Log" : "Add Log"}
          </button>

          {/* Logs Table */}
          <div className="mt-6 max-h-60 overflow-auto">
            <table className="w-full text-sm">
              <thead className="text-gray-400 border-b border-gray-700">
                <tr>
                  <th className="text-left p-2">Date</th>
                  <th className="text-left p-2">Duration (hrs)</th>
                  <th className="text-left p-2">Note</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, i) => (
                  <tr key={i} className="border-b border-gray-800">
                    <td className="p-2">{log.date}</td>
                    <td className="p-2">{(log.duration / 60).toFixed(2)}</td>
                    <td className="p-2">{log.note}</td>
                    <td className="p-2 flex gap-2">
                      <button onClick={() => handleEdit(i)}>
                        <Edit className="w-4 h-4 text-blue-400" />
                      </button>
                      <button onClick={() => handleDelete(i)}>
                        <Trash className="w-4 h-4 text-red-400" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Weekly Summary Chart */}
          <div className="mt-8">
            <h3 className="text-sm text-gray-400 mb-2">Weekly Summary</h3>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={accent} stopOpacity={0.8} />
                    <stop offset="95%" stopColor={accent} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" />
                <YAxis />
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="Hours"
                  stroke={accent}
                  fillOpacity={1}
                  fill="url(#colorHours)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </motion.div>
  );
};

export default TrackerPanel;
