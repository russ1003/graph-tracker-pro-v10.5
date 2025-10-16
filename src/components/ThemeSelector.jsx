import React from "react";
import { useAppContext } from "../context/AppContext";

/**
 * ThemeSelector:
 * - mode: light/dark
 * - accent: teal / purple / cyan / green
 * Saves to AppContext.settings.theme
 */

export default function ThemeSelector() {
  const { state, dispatch } = useAppContext();
  const t = state.settings.theme || { mode: "dark", accent: "teal" };

  const setTheme = (payload) => dispatch({ type: "SET_THEME", payload });

  return (
    <div className="space-y-3">
      <div>
        <label className="text-sm">Mode</label>
        <div className="mt-2 flex gap-2">
          {["dark", "light"].map((m) => (
            <button
              key={m}
              onClick={() => setTheme({ mode: m })}
              className={`px-3 py-1 rounded ${t.mode === m ? "bg-cyan-600 text-white" : "bg-slate-800 text-gray-300"}`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm">Accent</label>
        <div className="mt-2 flex gap-2">
          {["teal", "purple", "cyan", "green"].map((a) => (
            <button
              key={a}
              onClick={() => setTheme({ accent: a })}
              className={`px-3 py-1 rounded ${t.accent === a ? "bg-cyan-600 text-white" : "bg-slate-800 text-gray-300"}`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <div className="text-xs text-gray-400">
        Theme changes are saved locally. Use the "Reset" option in Settings if you want defaults.
      </div>
    </div>
  );
}
