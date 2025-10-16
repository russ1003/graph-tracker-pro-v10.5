// src/components/NotificationEngine.jsx
import React, { useEffect } from "react";
import { useAppContext } from "../context/AppContext";
import { showToast } from "../utils/toast";

export default function NotificationEngine() {
  const { state } = useAppContext();

  useEffect(() => {
    if (!state?.settings?.smartNotifications) return;

    const timer = setInterval(() => {
      const now = new Date();
      const mins = now.getMinutes();

      if (mins % 30 === 0) {
        const msg = "30-minute mark! Consider a quick stretch.";
        sendNotification(msg);
      }

      if (mins === 0 && now.getHours() % 2 === 0) {
        sendNotification("2-hour milestone reached — log your progress!");
      }
    }, 60_000); // every minute

    return () => clearInterval(timer);
  }, [state?.settings?.smartNotifications]);

  function sendNotification(msg) {
    if ("Notification" in window) {
      if (Notification.permission === "granted") {
        new Notification("Graph Tracker", { body: msg });
        showToast(msg, "info");
      } else if (Notification.permission !== "denied") {
        Notification.requestPermission().then((perm) => {
          if (perm === "granted") {
            new Notification("Graph Tracker", { body: msg });
            showToast(msg, "info");
          }
        });
      }
    } else {
      showToast(msg, "info");
    }
  }

  return null;
}
