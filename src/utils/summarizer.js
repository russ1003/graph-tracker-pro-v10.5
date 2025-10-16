// src/utils/summarizer.js
// Lightweight summarizer for logs: aggregates hours and produces a small textual insight.

export function summarizeLogs(logs = []) {
  if (!logs || logs.length === 0) return "No logs to summarize.";

  const last7 = logs.slice(-7);
  const totalMinutes = last7.reduce((s, l) => s + Number(l.duration || l.durationMinutes || 0), 0);
  const avgMinutes = Math.round((totalMinutes / last7.length) * 100) / 100;
  const daysTracked = new Set(last7.map((l) => l.date)).size;
  const avgHours = (avgMinutes / 60).toFixed(2);

  // simple mood hint: if avgMinutes > 6 hours (360) => productive
  const mood = avgMinutes >= 360 ? "highly productive" : avgMinutes >= 240 ? "productive" : "light activity";

  const summary = `Last ${last7.length} entries over ${daysTracked} day(s): total ${(totalMinutes / 60).toFixed(1)} hrs, avg ${avgHours} hrs/day — ${mood}.`;
  return summary;
}
