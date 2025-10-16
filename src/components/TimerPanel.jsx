// src/components/TimerPanel.jsx
import React, { useEffect, useRef, useState } from "react";
import { useAppContext } from "../context/AppContext";
import { registerTimerAPI } from "../utils/timerRegistry";

console.log("[TimerPanel] loaded");

export default function TimerPanel({ onStatusChange = () => {}, onTimeUpdate = () => {}, currentStatus = "Offline", pushEvent = () => {} }) {
  const { state, dispatch } = useAppContext();
  const [running, setRunning] = useState(false);
  const [minutes, setMinutes] = useState(0);
  const intervalRef = useRef(null);

  // register API for macro runner
  useEffect(() => {
    const api = {
      start: () => {
        setRunning(true);
        onStatusChange("On-Duty");
        pushEvent("info", "Timer started");
      },
      pause: () => {
        setRunning(false);
        onStatusChange("Paused");
        pushEvent("info", "Timer paused");
      },
      stop: () => {
        setRunning(false);
        onStatusChange("Offline");
        pushEvent("info", "Timer stopped");
      },
      getState: () => ({ running, minutes }),
    };
    registerTimerAPI(api);
    return () => registerTimerAPI(null);
  }, [running, minutes]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setMinutes((m) => {
          const next = m + 1;
          onTimeUpdate(next);
          // update liveTotals in global context every minute
          dispatch({ type: "UPDATE_LIVE_TOTALS", payload: { minutes: next } });
          return next;
        });
      }, 60_000); // 1 minute
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, dispatch, onTimeUpdate]);

  // quick start/stop handlers for UI/testing
  const handleStart = () => {
    setRunning(true);
    onStatusChange("On-Duty");
    pushEvent("success", "Started");
  };
  const handlePause = () => {
    setRunning(false);
    onStatusChange("Paused");
  };
  const handleStop = () => {
    setRunning(false);
    onStatusChange("Offline");
    setMinutes(0);
    dispatch({ type: "UPDATE_LIVE_TOTALS", payload: { minutes: 0 } });
  };

  // manual log creation
  const addManualLog = (payload) => {
    const log = {
      id: `log-${Date.now()}`,
      date: new Date().toISOString(),
      minutes: payload?.minutes || minutes,
      otMinutes: payload?.otMinutes || 0,
      nsMinutes: payload?.nsMinutes || 0,
      earnings: payload?.earnings || 0,
      note: payload?.note || "",
    };
    dispatch({ type: "ADD_MANUAL_LOG", payload: log });
    pushEvent("success", "Manual log added");
  };

  return (
    <div className="bg-slate-900/70 rounded-xl border border-slate-700 p-5">
      <h2 className="text-cyan-400 font-semibold">Timer Panel</h2>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        <div>
          <div className="text-sm text-slate-400">Status</div>
          <div className="text-lg font-semibold">{currentStatus}</div>
        </div>

        <div>
          <div className="text-sm text-slate-400">Minutes</div>
          <div className="text-2xl font-bold">{minutes} min</div>
        </div>

        <div className="flex gap-2">
          <button onClick={handleStart} className="px-3 py-1 rounded bg-neon-cyan text-black">Start</button>
          <button onClick={handlePause} className="px-3 py-1 rounded bg-yellow-500 text-black">Pause</button>
          <button onClick={handleStop} className="px-3 py-1 rounded bg-red-600 text-white">Stop</button>
          <button onClick={() => addManualLog({ minutes })} className="px-3 py-1 rounded bg-emerald-500 text-white">Add Log</button>
        </div>
      </div>

      <div className="mt-4 text-xs text-slate-400">
        Live mode + Manual logs supported. Timer API registered for macros.
      </div>
    </div>
  );
}
