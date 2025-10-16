// src/utils/notifEnhancer.js
// Enhances notifications based on logs: break reminders, cutoff proximity, etc.

export function pushEnhancedNotif(logs = [], pushNotif = () => {}, level = "normal") {
  try {
    if (!logs || logs.length === 0) return;
    const today = new Date().toISOString().split("T")[0];
    const todayMinutes = logs.filter((l) => l.date === today).reduce((s, l) => s + (Number(l.duration || l.durationMinutes || 0)), 0);

    // break reminder: if todayMinutes > 6 hours (360) notify to take a break
    if (todayMinutes >= 360) {
      pushNotif("🔔 You've worked 6+ hours today — consider taking a break.", "info");
    }

    // cutoff proximity (example threshold 80% of 80 hours = 64 hours)
    const totalMinutes = logs.reduce((s, l) => s + Number(l.duration || l.durationMinutes || 0), 0);
    const totalHours = totalMinutes / 60;
    const cutoffThreshold = 80; // example monthly cutoff target
    if (totalHours >= cutoffThreshold * 0.8) {
      pushNotif(`🔥 You're at ${Math.round((totalHours / cutoffThreshold) * 100)}% of cutoff hours.`, "info");
    }

    // low activity hint (if recent average < 2 hours/day)
    const last7 = logs.slice(-7);
    const avgMin = last7.reduce((s, l) => s + Number(l.duration || l.durationMinutes || 0), 0) / Math.max(1, last7.length);
    if (avgMin <= 120) {
      // only gentle nudge
      if (level !== "silent") pushNotif("🔎 Your recent daily average is low — try scheduling focused time.", "info");
    }
  } catch (e) {
    // swallow
    console.warn("notifEnhancer error", e);
  }
}
