// src/hooks/useScheduler.js
// Smart Scheduler: Generates daily reminders & event suggestions
import { useEffect } from "react";

export function useScheduler(enable, logs, setNotifications) {
  useEffect(() => {
    if (!enable || !logs) return;

    const reminders = [];
    const today = new Date().toISOString().split("T")[0];
    const todayLogs = logs.filter((l) => l.date === today);

    if (todayLogs.length === 0) {
      reminders.push({
        type: "reminder",
        text: "You haven't logged any hours today — remember to start your shift!",
      });
    } else {
      const total = todayLogs.reduce((a, b) => a + (b.totalHours || 0), 0);
      if (total >= 8) {
        reminders.push({
          type: "congrats",
          text: "🎉 Great job! You’ve hit your 8-hour goal today.",
        });
      } else if (total >= 6) {
        reminders.push({
          type: "encourage",
          text: "💪 Almost there! Add your remaining hours to reach today’s target.",
        });
      }
    }

    reminders.push({
      type: "info",
      text: "💾 Auto-backup runs every 3 minutes — your data is safe.",
    });

    setNotifications(reminders);
  }, [enable, logs, setNotifications]);
}
