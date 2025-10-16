// src/components/TrackerPanel.jsx
import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useAppContext } from "../context/AppContext";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Play, Pause, StopCircle, Edit, Trash, Plus } from "lucide-react";

const TrackerPanel = () => {
  const ctx = useAppContext();
  const {
    logs = [],
    addLog,
    setLogs,
    pushNotif,
    accent = "#00ffff",
    salaryRate,
    freelancePay,
    kpis,
  } = ctx;

  const [isRunning, setIsRunning] = useState(false);
  const [startTs, setStartTs] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [manual, setManual] = useState({
    date: "",
    timeIn: "",
    timeOut: "",
    note: "",
    rateType: "main",
    freelanceIsDaily: false,
    deduction: 0,
    freelanceAmount: freelancePay?.amount || 0,
    freelanceCurrency: freelancePay?.currency || "PHP",
  });
  const [editingIndex, setEditingIndex] = useState(null);
  const [isCompact, setIsCompact] = useState(false);

  // timer tick
  useEffect(() => {
    let t;
    if (isRunning) {
      t = setInterval(() => setElapsed((e) => e + 1), 1000);
    }
    return () => clearInterval(t);
  }, [isRunning]);

  // compute displayed elapsed string
  const elapsedStr = useMemo(() => {
    const s = elapsed;
    const hh = Math.floor(s / 3600)
      .toString()
      .padStart(2, "0");
    const mm = Math.floor((s % 3600) / 60)
      .toString()
      .padStart(2, "0");
    const ss = (s % 60).toString().padStart(2, "0");
    return `${hh}:${mm}:${ss}`;
  }, [elapsed]);

  // weekly chart data
  const weeklyData = useMemo(() => {
    const last7 = logs.slice(-7);
    return last7.map((l) => ({ name: l.date, Hours: ((l.duration || 0) / 60).toFixed(2) }));
  }, [logs]);

  // start/pause/stop handlers
  const handleStart = () => {
    setIsRunning(true);
    setStartTs(Date.now());
    setElapsed(0);
    pushNotif("⏱ Timer started", "success");
  };
  const handlePause = () => {
    setIsRunning(false);
    pushNotif("⏸ Timer paused", "info");
  };
  const handleStop = () => {
    setIsRunning(false);
    if (!startTs) {
      pushNotif("No active timer", "error");
      return;
    }
    const mins = Math.round((Date.now() - startTs) / 60000);
    // add live log via addLog
    const l = addLog({
      date: new Date().toISOString().split("T")[0],
      duration: mins,
      note: "Live tracked",
      rateType: "main",
    });
    setStartTs(null);
    setElapsed(0);
    pushNotif(`🛑 Logged ${Math.round(mins / 60 * 100) / 100} hrs`, "success");
    return l;
  };

  // manual handlers
  const resetManual = () =>
    setManual({
      date: "",
      timeIn: "",
      timeOut: "",
      note: "",
      rateType: "main",
      freelanceIsDaily: false,
      deduction: 0,
      freelanceAmount: freelancePay?.amount || 0,
      freelanceCurrency: freelancePay?.currency || "PHP",
    });

  const handleAddManual = () => {
    if (!manual.date) return pushNotif("Please choose a date", "error");
    // if user chose freelance and set freelanceIsDaily, we mark it
    const payload = {
      date: manual.date,
      timeIn: manual.timeIn || null,
      timeOut: manual.timeOut || null,
      duration: manual.duration || undefined,
      note: manual.note,
      rateType: manual.rateType || "main",
      freelanceIsDaily: !!manual.freelanceIsDaily,
      deduction: Number(manual.deduction || 0),
      meta: { source: "manual" },
    };
    // if freelance amount provided, update context freelancePay for future logs
    if (manual.rateType === "freelance" && manual.freelanceAmount) {
      // safe update via context if offered
      if (ctx.setFreelancePay) ctx.setFreelancePay({ amount: Number(manual.freelanceAmount), currency: manual.freelanceCurrency });
    }
    if (editingIndex !== null && Number.isInteger(editingIndex)) {
      // replace existing
      const updated = logs.map((l, idx) => (idx === editingIndex ? { ...l, ...payload } : l));
      setLogs(updated);
      setEditingIndex(null);
      pushNotif("Log updated", "success");
    } else {
      addLog(payload);
      pushNotif("Manual log added", "success");
    }
    resetManual();
  };

  const handleEdit = (i) => {
    const l = logs[i];
    if (!l) return;
    setManual({
      date: l.date || "",
      timeIn: l.timeIn || "",
      timeOut: l.timeOut || "",
      note: l.note || "",
      rateType: l.rateType || "main",
      freelanceIsDaily: !!l.freelanceIsDaily,
      deduction: l.deduction || 0,
      freelanceAmount: freelancePay?.amount || 0,
      freelanceCurrency: freelancePay?.currency || "PHP",
    });
    setEditingIndex(i);
  };

  const handleDelete = (i) => {
    const updated = logs.filter((_, idx) => idx !== i);
    setLogs(updated);
    pushNotif("Log removed", "info");
  };

  // UI glow
  const glow = `0 0 18px ${accent}33, 0 0 40px ${accent}22`;

  return (
    <motion.div
      className="p-6 rounded-2xl bg-gray-900/70 shadow-lg text-white relative overflow-hidden"
      style={{ boxShadow: glow }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">⏱ Time Tracker</h2>
        <div className="flex items-center gap-3">
          <button onClick={() => setIsCompact((c) => !c)} className="text-sm text-gray-300">
            {isCompact ? "Expand" : "Compact"}
          </button>
        </div>
      </div>

      {isCompact ? (
        <div className="flex items-center gap-3">
          <button onClick={handleStart} title="Start"><Play className="w-6 h-6 text-green-400" /></button>
          <button onClick={handlePause} title="Pause"><Pause className="w-6 h-6 text-yellow-400" /></button>
          <button onClick={handleStop} title="Stop"><StopCircle className="w-6 h-6 text-red-400" /></button>
          <div className="ml-4 font-mono">{elapsedStr}</div>
        </div>
      ) : (
        <>
          {/* Live Timer */}
          <div className="flex items-center gap-3 mb-4">
            <button onClick={handleStart} className="p-2 rounded-md bg-gray-800/60"><Play /></button>
            <button onClick={handlePause} className="p-2 rounded-md bg-gray-800/60"><Pause /></button>
            <button onClick={handleStop} className="p-2 rounded-md bg-gray-800/60"><StopCircle /></button>
            <span className="ml-4 text-lg font-mono">{elapsedStr}</span>
            <div className="ml-auto text-sm text-gray-400">Rate: {salaryRate} /hr</div>
          </div>

          {/* Manual Input */}
          <div className="grid grid-cols-4 gap-3 mb-3">
            <input className="input-neon" type="date" value={manual.date} onChange={(e) => setManual({ ...manual, date: e.target.value })} />
            <input className="input-neon" type="time" value={manual.timeIn} onChange={(e) => setManual({ ...manual, timeIn: e.target.value })} />
            <input className="input-neon" type="time" value={manual.timeOut} onChange={(e) => setManual({ ...manual, timeOut: e.target.value })} />
            <select className="input-neon" value={manual.rateType} onChange={(e) => setManual({ ...manual, rateType: e.target.value })}>
              <option value="main">Main Job</option>
              <option value="freelance">Freelance</option>
            </select>
            <input className="input-neon col-span-2" placeholder="Note" value={manual.note} onChange={(e) => setManual({ ...manual, note: e.target.value })} />
            <input className="input-neon" type="number" value={manual.deduction} onChange={(e) => setManual({ ...manual, deduction: e.target.value })} placeholder="Deduction" />
            {/* Freelance amount input (optional) */}
            {manual.rateType === "freelance" && (
              <>
                <input className="input-neon" type="number" value={manual.freelanceAmount} onChange={(e) => setManual({ ...manual, freelanceAmount: e.target.value })} placeholder="Freelance amt" />
                <select className="input-neon" value={manual.freelanceCurrency} onChange={(e) => setManual({ ...manual, freelanceCurrency: e.target.value })}>
                  <option>PHP</option>
                  <option>USD</option>
                </select>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={manual.freelanceIsDaily} onChange={(e) => setManual({ ...manual, freelanceIsDaily: e.target.checked })} />
                  Freelance is Daily
                </label>
              </>
            )}
          </div>

          <div className="flex gap-2 mb-4">
            <button className="btn-neon" onClick={handleAddManual}><Plus className="inline w-4 h-4 mr-2" /> {editingIndex !== null ? "Update Log" : "Add Log"}</button>
            <button className="px-3 py-2 rounded bg-gray-800" onClick={resetManual}>Clear</button>
          </div>

          {/* Logs table */}
          <div className="max-h-60 overflow-auto">
            <table className="w-full text-sm">
              <thead className="text-gray-400">
                <tr>
                  <th className="text-left p-2">Date</th>
                  <th className="text-left p-2">Duration (hrs)</th>
                  <th className="text-left p-2">Type</th>
                  <th className="text-left p-2">Income</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 && <tr><td colSpan={5} className="p-3 text-gray-400">No logs yet.</td></tr>}
                {logs.map((l, i) => (
                  <tr key={l.id || i} className="border-t border-gray-800">
                    <td className="p-2">{l.date}</td>
                    <td className="p-2">{((l.duration || 0) / 60).toFixed(2)}</td>
                    <td className="p-2">{l.rateType === "freelance" ? "Freelance" : "Main"}</td>
                    <td className="p-2">{(l.income || 0).toLocaleString()}</td>
                    <td className="p-2 flex gap-2 justify-end">
                      <button onClick={() => handleEdit(i)} title="Edit"><Edit className="w-4 h-4 text-blue-400" /></button>
                      <button onClick={() => handleDelete(i)} title="Delete"><Trash className="w-4 h-4 text-red-400" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Weekly Chart */}
          <div className="mt-6">
            <h3 className="text-sm text-gray-400 mb-2">Weekly Summary</h3>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="cHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={accent} stopOpacity={0.8} />
                    <stop offset="95%" stopColor={accent} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" />
                <YAxis />
                <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                <Tooltip />
                <Area type="monotone" dataKey="Hours" stroke={accent} fill="url(#cHours)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </motion.div>
  );
};

export default TrackerPanel;
