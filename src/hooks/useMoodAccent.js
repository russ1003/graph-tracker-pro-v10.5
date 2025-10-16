// src/hooks/useMoodAccent.js
// Auto accent adaptation based on average hours, trend & logs
import { useEffect } from "react";

export function useMoodAccent(enable, setAccent, logs = []) {
  useEffect(() => {
    if (!enable || !logs || logs.length === 0) return;

    const total = logs.reduce((a, b) => a + (b.totalHours || 0), 0);
    const avg = total / logs.length;

    let newAccent = "#00ffff"; // default neon
    if (avg >= 8) newAccent = "#00fff7"; // productive (aqua)
    else if (avg >= 6) newAccent = "#7cff00"; // stable (lime)
    else if (avg >= 4) newAccent = "#ffaa00"; // moderate (amber)
    else newAccent = "#ff3366"; // low (stress/red)

    // Smooth CSS transition
    document.documentElement.style.setProperty("--accent", newAccent);
    setAccent(newAccent);
  }, [enable, logs, setAccent]);
}
