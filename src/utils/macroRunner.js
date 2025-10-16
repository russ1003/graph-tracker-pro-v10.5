// src/utils/macroRunner.js
import { showToast } from "./toast";
import { registerTimerAPI } from "./timerRegistry";

export async function runMacroAction(action, ctx = {}) {
  const { state, dispatch } = ctx;

  try {
    if (!action) return;
    const timerAPI = registerTimerAPI();

    switch (action) {
      case "startTimer":
        timerAPI.startTimer?.();
        showToast("Shift started", "success");
        break;

      case "pauseTimer":
        timerAPI.pauseTimer?.();
        showToast("Timer paused", "info");
        break;

      case "stopTimer":
        timerAPI.stopTimer?.();
        showToast("Timer stopped", "warning");
        break;

      case "toggleTheme":
        dispatch({
          type: "SET_SETTINGS",
          payload: {
            ...state.settings,
            darkMode: !state.settings.darkMode,
          },
        });
        showToast("Theme toggled", "success");
        break;

      case "openPanel:tracker":
        window.dispatchEvent(new CustomEvent("navigate", { detail: "tracker" }));
        showToast("Opening Tracker Panel", "info");
        break;

      case "openPanel:dashboard":
        window.dispatchEvent(new CustomEvent("navigate", { detail: "dashboard" }));
        showToast("Opening Dashboard", "info");
        break;

      case "openPanel:settings":
        window.dispatchEvent(new CustomEvent("navigate", { detail: "settings" }));
        showToast("Opening Settings", "info");
        break;

      case "syncDrive":
        showToast("Cloud sync initiated (placeholder)", "info");
        break;

      default:
        if (typeof action === "function") action();
        else showToast(`Unknown macro: ${action}`, "warning");
    }
  } catch (err) {
    console.error("[MacroRunner] Error:", err);
    showToast("Macro execution failed", "error");
  }
}
