// src/hooks/useShortcutRunner.jsx
import { useEffect } from "react";
import { useAppContext } from "../context/AppContext";
import { runMacroAction } from "../utils/macroRunner";

export default function useShortcutRunner() {
  const { state, dispatch } = useAppContext();

  useEffect(() => {
    const handler = (e) => {
      if (!state?.macros?.length) return;

      const combo = [
        e.ctrlKey ? "Ctrl" : "",
        e.metaKey ? "Cmd" : "",
        e.altKey ? "Alt" : "",
        e.shiftKey ? "Shift" : "",
        e.key?.length === 1 ? e.key.toUpperCase() : e.key,
      ]
        .filter(Boolean)
        .join("+");

      const macro = state.macros.find((m) => m.shortcut === combo);
      if (macro) {
        e.preventDefault();
        runMacroAction(macro.action);

        dispatch({
          type: "SET_LAST_MACRO_EVENT",
          payload: { ...macro, origin: "Keyboard", triggeredAt: Date.now() },
        });

        if (Notification.permission === "granted") {
          new Notification(`Macro Triggered: ${macro.name}`, {
            body: `Action: ${macro.action}`,
          });
        }
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [state.macros]);

  return null;
}
