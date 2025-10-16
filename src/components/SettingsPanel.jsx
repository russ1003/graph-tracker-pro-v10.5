import React, { useState } from "react";
import { useAppContext } from "../context/AppContext";
import { motion, AnimatePresence } from "framer-motion";

const SettingsPanel = () => {
  const {
    theme,
    setTheme,
    accent,
    setAccent,
    voiceEnabled,
    setVoiceEnabled,
    smartNotifEnabled,
    setSmartNotifEnabled,
    pin,
    setPin,
    locked,
    unlockWithPin,
    pushNotif,
  } = useAppContext();

  const [pinInput, setPinInput] = useState("");
  const [showPINConfig, setShowPINConfig] = useState(false);
  const [showMacroEditor, setShowMacroEditor] = useState(false);

  // 🎨 Accent presets
  const accents = [
    { name: "Neon Cyan", color: "#00ffff" },
    { name: "Electric Purple", color: "#bf00ff" },
    { name: "Soft Slate", color: "#7a7a7a" },
    { name: "Lime Glow", color: "#bfff00" },
    { name: "Pure White", color: "#ffffff" },
  ];

  const handlePINSave = () => {
    if (pinInput.trim().length < 4) {
      pushNotif("PIN must be at least 4 digits.", "error");
      return;
    }
    setPin(pinInput.trim());
    setShowPINConfig(false);
    pushNotif("✅ PIN saved successfully.", "success");
  };

  const handleUnlock = () => {
    unlockWithPin(pinInput);
    setPinInput("");
  };

  return (
    <motion.div
      className="p-6 mt-6 rounded-2xl shadow-lg w-full max-w-2xl backdrop-blur-lg"
      style={{
        background: `${accent}10`,
        border: `1px solid ${accent}40`,
        boxShadow: `0 0 25px ${accent}40`,
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h2
        className="text-2xl font-bold mb-4 tracking-wide"
        style={{ color: accent }}
      >
        ⚙️ Settings
      </h2>

      {/* 🌓 THEME SWITCH */}
      <div className="flex justify-between items-center mb-4">
        <span className="font-medium">Theme Mode</span>
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="px-3 py-1 rounded-lg text-sm font-semibold transition"
          style={{
            background: theme === "dark" ? "#222" : "#ddd",
            color: theme === "dark" ? "#fff" : "#000",
          }}
        >
          {theme === "dark" ? "🌙 Dark" : "☀️ Light"}
        </button>
      </div>

      {/* 🎨 ACCENT COLOR */}
      <div className="mb-4">
        <span className="font-medium block mb-2">Accent Color</span>
        <div className="flex gap-3 flex-wrap">
          {accents.map((a) => (
            <button
              key={a.name}
              className={`w-8 h-8 rounded-full border-2 transition-all ${
                accent === a.color
                  ? "scale-110 border-white"
                  : "border-transparent"
              }`}
              style={{ background: a.color, boxShadow: `0 0 10px ${a.color}` }}
              onClick={() => setAccent(a.color)}
            ></button>
          ))}
        </div>
      </div>

      {/* 🔊 VOICE CONTROL */}
      <div className="flex justify-between items-center mb-4">
        <span className="font-medium">Enable Voice Commands</span>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={voiceEnabled}
            onChange={() => setVoiceEnabled(!voiceEnabled)}
          />
          <div
            className="w-11 h-6 bg-gray-400 rounded-full peer-focus:outline-none
              peer-checked:after:translate-x-full peer-checked:bg-green-500
              after:content-[''] after:absolute after:top-[2px] after:left-[2px]
              after:bg-white after:border-gray-300 after:border after:rounded-full
              after:h-5 after:w-5 after:transition-all"
          ></div>
        </label>
      </div>

      {/* 🔔 SMART NOTIFICATIONS */}
      <div className="flex justify-between items-center mb-4">
        <span className="font-medium">Smart Notifications</span>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={smartNotifEnabled}
            onChange={() => setSmartNotifEnabled(!smartNotifEnabled)}
          />
          <div
            className="w-11 h-6 bg-gray-400 rounded-full peer-focus:outline-none
              peer-checked:after:translate-x-full peer-checked:bg-green-500
              after:content-[''] after:absolute after:top-[2px] after:left-[2px]
              after:bg-white after:border-gray-300 after:border after:rounded-full
              after:h-5 after:w-5 after:transition-all"
          ></div>
        </label>
      </div>

      {/* 🧩 MACRO EDITOR */}
      <div className="flex justify-between items-center mb-4">
        <span className="font-medium">Macro Shortcuts</span>
        <button
          onClick={() => setShowMacroEditor(true)}
          className="px-3 py-1 text-sm rounded-lg border border-gray-500 hover:bg-gray-800 transition"
        >
          Open Editor
        </button>
      </div>

      {/* 🔐 PIN / AUTO LOCK */}
      <div className="flex justify-between items-center mb-2">
        <span className="font-medium">PIN Lock</span>
        <button
          onClick={() => setShowPINConfig(!showPINConfig)}
          className="px-3 py-1 text-sm rounded-lg border border-gray-500"
        >
          {pin ? "Change PIN" : "Set PIN"}
        </button>
      </div>

      <AnimatePresence>
        {showPINConfig && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="mt-3 p-3 rounded-lg border border-gray-600"
          >
            <input
              type="password"
              placeholder="Enter 4+ digit PIN"
              className="px-3 py-2 rounded-lg w-full bg-transparent border border-gray-500 focus:outline-none mb-2"
              style={{ color: accent }}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
            />
            <button
              onClick={handlePINSave}
              className="w-full py-2 rounded-lg text-sm font-semibold"
              style={{
                background: accent,
                color: "#000",
                boxShadow: `0 0 10px ${accent}`,
              }}
            >
              Save PIN
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🔓 Locked State */}
      {locked && (
        <motion.div
          className="mt-6 p-4 border rounded-lg text-center"
          style={{ borderColor: accent }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <h3 className="font-semibold mb-2 text-lg">🔒 App Locked</h3>
          <input
            type="password"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="Enter PIN"
            className="px-3 py-2 rounded-lg border w-full mb-2 text-center bg-transparent"
            style={{ borderColor: accent }}
          />
          <button
            onClick={handleUnlock}
            className="px-4 py-2 rounded-lg text-sm font-semibold"
            style={{
              background: accent,
              color: "#000",
              boxShadow: `0 0 10px ${accent}`,
            }}
          >
            Unlock
          </button>
        </motion.div>
      )}

      {/* ⚙️ Macro Editor Modal */}
      <AnimatePresence>
        {showMacroEditor && (
          <MacroEditor onClose={() => setShowMacroEditor(false)} />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// 🧩 Internal Macro Editor (Safe to keep here)
function MacroEditor({ onClose }) {
  return (
    <motion.div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-gray-900 rounded-2xl p-6 shadow-lg w-full max-w-md text-white relative"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
      >
        <h3 className="text-lg font-semibold mb-3">🎛 Macro Shortcut Editor</h3>
        <p className="text-sm text-gray-400 mb-4">
          Assign hotkeys and actions to automate your workflow.
        </p>

        <div className="space-y-3">
          <input
            type="text"
            placeholder="Shortcut (e.g. Ctrl+Alt+S)"
            className="w-full bg-gray-800 p-2 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Action (e.g. startTimer)"
            className="w-full bg-gray-800 p-2 rounded-lg text-sm"
          />
        </div>

        <div className="flex justify-end mt-5 gap-3">
          <button
            onClick={onClose}
            className="px-3 py-1 rounded-lg bg-gray-700 hover:bg-gray-600"
          >
            Close
          </button>
          <button
            className="px-3 py-1 rounded-lg bg-blue-500 hover:bg-blue-600 text-white"
          >
            Save
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default SettingsPanel;
