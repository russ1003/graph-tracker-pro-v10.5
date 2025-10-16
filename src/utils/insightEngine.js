// src/utils/insightEngine.js
export function analyzeLogs(logs = [], journal = []) {
  const meta = {
    avgHours: 0,
    totalDays: logs.length,
    consistencyScore: 0,
    mood: "neutral",
  };

  if (logs.length > 0) {
    const hours = logs.map(l => l.totalHours || 0);
    const avg = hours.reduce((a, b) => a + b, 0) / logs.length;
    const variance = hours.reduce((acc, h) => acc + Math.pow(h - avg, 2), 0) / logs.length;
    meta.avgHours = avg.toFixed(2);
    meta.consistencyScore = Math.max(0, 100 - variance * 10).toFixed(0);
  }

  // Mood analysis from journal
  const moodWords = {
    positive: ["good", "productive", "great", "happy", "focused", "accomplished"],
    negative: ["tired", "stressed", "sad", "lazy", "frustrated"],
  };
  const joined = journal.join(" ").toLowerCase();
  const positiveCount = moodWords.positive.filter(w => joined.includes(w)).length;
  const negativeCount = moodWords.negative.filter(w => joined.includes(w)).length;
  meta.mood = positiveCount > negativeCount ? "positive" : negativeCount > positiveCount ? "negative" : "neutral";

  // Tags detection
  const tags = [];
  if (meta.avgHours > 8) tags.push("Overtime-heavy");
  if (meta.consistencyScore > 80) tags.push("Stable routine");
  if (meta.mood === "negative") tags.push("Low mood");
  if (meta.mood === "positive") tags.push("High motivation");

  // Recommendations
  const recommendations = [];
  if (meta.mood === "negative") recommendations.push("Take regular breaks and avoid burnout.");
  if (meta.consistencyScore < 60) recommendations.push("Aim for consistent daily work hours.");
  if (meta.avgHours < 6) recommendations.push("Increase focus hours for better performance.");

  const dayStats = logs.map(l => ({
    date: l.date || "—",
    total: l.totalHours || 0,
  }));

  return { meta, dayStats, tags, recommendations };
}
