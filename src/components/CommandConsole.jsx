import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppContext } from "../context/AppContext";
import { forecast } from "../utils/forecastEngine";
import { Terminal, Zap, Timer, Cpu, Brain } from "lucide-react";

const CommandConsole = () => {
  const {
    trackerState,
    logs,
    macros,
    aiInsights,
    accent,
    startTimer,
    pauseTimer,
    stopTimer,
    pushNotif,
  } = useAppContext();

  const [visible, setVisible] = useState(false);
  const [command, setCommand] = useState("");
  const [output, setOutput] = useState([]);
  const bottomRef = useRef();

  // Toggle console
  useEffect(() => {
    const handleKey = (e) => {
      if (e.ctrlKey && e.key === "`") setVisible((v) => !v);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [output]);

  const glow = `0 0 20px ${accent}, 0 0 40px ${accent}55`;

  const typeOutput = (cmd, text) => {
    const lines = text.split("\n");
    let index = 0;
    const interval = setInterval(() => {
      setOutput((prev) => [
        ...prev.slice(0, -1),
        {
          cmd,
          response: prev[prev.length - 1].response + "\n" + lines[index],
        },
      ]);
      index++;
      if (index >= lines.length) clearInterval(interval);
    }, 30);
  };

  const executeCommand = (cmd) => {
    const c = cmd.trim().toLowerCase();
    let response = "";

    // 🧠 AI Commands
    if (c.includes("analyze") || c.includes("insight")) {
      if (aiInsights.length === 0) response = "No AI insights available yet.";
      else {
        const last = aiInsights.slice(-1)[0];
        response = `🧠 Latest Insight (${last.date}):\n${last.text}`;
      }
    } else if (c.includes("forecast")) {
      const data = forecast(logs);
      const avg = data.reduce((a, b) => a + (b.hours || 0), 0) / data.length;
      response = `📈 Forecast Summary:\nAverage predicted hours: ${avg.toFixed(
        2
      )}\nTrend: ${
        avg > 8 ? "High workload ahead" : "Stable week expected"
      }\nDays analyzed: ${data.length}`;
    } else if (c.includes("summarize") || c.includes("summary")) {
      const total = logs.reduce(
        (sum, log) => sum + parseFloat(log.totalHours || 0),
        0
      );
      const days = new Set(logs.map((l) => l.date)).size;
      response = `🗓 Summary:\n${days} days tracked.\nTotal: ${total.toFixed(
        2
      )} hrs.\nAvg per day: ${(total / (days || 1)).toFixed(2)} hrs.`;
    }

    // 🕹 Core Commands
    else {
      switch (c) {
        case "help":
          response = `Available commands:
- start / pause / stop : timer controls
- logs / macros : list items
- summary / analyze / forecast : AI insight
- clear : clear console
- help : show this help menu`;
          break;

        case "start":
          startTimer && startTimer();
          pushNotif && pushNotif("Timer started", "success");
          response = "🟢 Timer started.";
          break;

        case "pause":
          pauseTimer && pauseTimer();
          pushNotif && pushNotif("Timer paused", "info");
          response = "⏸ Timer paused.";
          break;

        case "stop":
          stopTimer && stopTimer();
          pushNotif && pushNotif("Timer stopped", "warning");
          response = "🔴 Timer stopped.";
          break;

        case "logs":
          response =
            logs && logs.length
              ? logs
                  .slice(-5)
                  .map((l) => `📘 ${l.date}: ${l.totalHours} hrs`)
                  .join("\n")
              : "No logs recorded.";
          break;

        case "macros":
          response =
            macros && macros.length
              ? macros.map((m) => `⚡ ${m.name}`).join("\n")
              : "No macros defined.";
          break;

        case "clear":
          setOutput([]);
          return;

        default:
          response = `❓ Unknown command: "${c}". Try "help" or "analyze week".`;
      }
    }

    setOutput((prev) => [...prev, { cmd, response: "" }]);
    setTimeout(() => typeOutput(cmd, response), 60);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!command.trim()) return;
    executeCommand(command);
    setCommand("");
  };

  const { running, startTime, elapsed } = trackerState || {};

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed bottom-0 left-0 right-0 bg-gray-950/95 text-gray-100 border-t border-gray-800 shadow-2xl backdrop-blur-md"
          style={{ boxShadow: glow }}
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          <div className="p-4 font-mono text-sm">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-cyan-400 flex items-center gap-2 text-base font-semibold">
                <Terminal className="w-5 h-5" /> Command Console
              </h2>
              <span className="text-xs text-gray-500">
                Press <kbd>Ctrl</kbd> + <kbd>~</kbd> to toggle
              </span>
            </div>

            {/* Live Status */}
            <div className="flex flex-wrap gap-4 mb-3 text-xs text-gray-400">
              <div className="flex items-center gap-1">
                <Timer className="w-4 h-4 text-cyan-400" />
                {running
                  ? `Running (${Math.floor(elapsed / 60000)} min)`
                  : "Idle"}
              </div>
              <div className="flex items-center gap-1">
                <Cpu className="w-4 h-4 text-green-400" /> Logs:{" "}
                {logs?.length || 0}
              </div>
              <div className="flex items-center gap-1">
                <Zap className="w-4 h-4 text-yellow-400" /> Macros:{" "}
                {macros?.length || 0}
              </div>
              <div className="flex items-center gap-1">
                <Brain className="w-4 h-4 text-pink-400" /> Insights:{" "}
                {aiInsights?.length || 0}
              </div>
            </div>

            {/* Output */}
            <div className="bg-gray-900/70 border border-gray-800 rounded-lg p-3 max-h-60 overflow-y-auto mb-3">
              {output.length === 0 ? (
                <p className="text-gray-500">Type "help" or "analyze today".</p>
              ) : (
                output.map((item, i) => (
                  <div key={i} className="mb-1">
                    <p className="text-cyan-300">> {item.cmd}</p>
                    <pre className="text-gray-300 whitespace-pre-wrap">
                      {item.response}
                    </pre>
                  </div>
                ))
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit}>
              <div className="flex items-center gap-2">
                <span className="text-cyan-400">{">"}</span>
                <input
                  type="text"
                  value={command}
                  onChange={(e) => setCommand(e.target.value)}
                  className="flex-1 bg-transparent border-none outline-none text-gray-100 placeholder-gray-500"
                  placeholder="Enter command..."
                />
              </div>
            </form>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CommandConsole;
