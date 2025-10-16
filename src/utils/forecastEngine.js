// src/utils/forecastEngine.js
// 🔮 Forecast & Insight Engine — Local predictive analysis helper

import { format, subDays, addDays } from "date-fns";

/**
 * Basic forecast function
 * Analyzes logs to project next-day workload or time efficiency.
 * Returns an object containing averages, trends, and predicted metrics.
 */
export function forecast(logs = []) {
  if (!logs.length) {
    return {
      message: "No logs yet — need at least 3 days of data for forecast.",
      average: 0,
      trend: "neutral",
      predicted: 0,
      history: [],
    };
  }

  // Group data by day
  const dailyTotals = logs.reduce((acc, log) => {
    const day = format(new Date(log.date), "yyyy-MM-dd");
    acc[day] = (acc[day] || 0) + (log.hours || 0);
    return acc;
  }, {});

  const days = Object.keys(dailyTotals);
  const values = Object.values(dailyTotals);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;

  const recent = values.slice(-3);
  const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;

  const trend =
    recentAvg > avg * 1.05
      ? "up"
      : recentAvg < avg * 0.95
      ? "down"
      : "stable";

  const predicted =
    trend === "up"
      ? recentAvg * 1.05
      : trend === "down"
      ? recentAvg * 0.95
      : recentAvg;

  // Create forecast timeline (next 7 days)
  const forecastDays = Array.from({ length: 7 }).map((_, i) => {
    const date = addDays(new Date(), i + 1);
    return {
      date: format(date, "yyyy-MM-dd"),
      predictedHours: Number(predicted.toFixed(2)),
    };
  });

  return {
    average: Number(avg.toFixed(2)),
    recentAvg: Number(recentAvg.toFixed(2)),
    trend,
    predicted: Number(predicted.toFixed(2)),
    forecastDays,
  };
}
