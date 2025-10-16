// src/components/VoiceAssistant.jsx
import React, { useState, useEffect } from "react";
import { Mic, MicOff } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppContext } from "../context/AppContext";

export default function VoiceAssistant() {
  const { state, dispatch, pushNotif } = useAppContext() || {};
  const enableVoice = state?.settings?.enableVoice || false;
  const accent = state?.settings?.theme?.accent || "cyan";

  const [active, setActive] = useState(false);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    if (!enableVoice) return;
    let recognition;

    try {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        console.warn("Voice API not supported.");
        return;
      }

      recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = "en-US";

      recognition.onstart = () => setListening(true);
      recognition.onend = () => setListening(false);

      recognition.onresult = (event) => {
        const transcript = event.results[event.results.length - 1][0].transcript
          .trim()
          .toLowerCase();

        console.log("🎙 Heard:", transcript);
        pushNotif?.(`🎧 Heard: ${transcript}`, "info");

        if (transcript.includes("time in")) dispatch({ type: "START_TIMER" });
        if (transcript.includes("pause")) dispatch({ type: "PAUSE_TIMER" });
        if (transcript.includes("stop")) dispatch({ type: "STOP_TIMER" });
        if (transcript.includes("open settings"))
          dispatch({ type: "SET_ACTIVE_PANEL", payload: "settings" });
        if (transcript.includes("open dashboard"))
          dispatch({ type: "SET_ACTIVE_PANEL", payload: "dashboard" });
      };

      if (active) recognition.start();
      return () => recognition?.stop();
    } catch (err) {
      console.error("Voice setup failed", err);
    }
  }, [active, enableVoice]);

  if (!enableVoice) return null;

  return (
    <div className="relative">
      <motion.button
        onClick={() => setActive(!active)}
        whileTap={{ scale: 0.9 }}
        className={`flex items-center gap-1 px-2 py-1 rounded-md border border-${accent}-700/50 bg-slate-800/60 hover:bg-slate-700/60 transition-all`}
      >
        {active ? (
          <Mic
            size={18}
            className={`text-${accent}-400 drop-shadow-[0_0_6px_rgba(34,211,238,0.6)]`}
          />
        ) : (
          <MicOff size={18} className="text-gray-400" />
        )}
        <span className="hidden md:inline text-xs text-gray-300">
          {active ? "Listening..." : "Voice"}
        </span>
      </motion.button>

      <AnimatePresence>
        {listening && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className={`absolute top-8 right-0 text-xs text-${accent}-400 bg-slate-900 px-3 py-1 rounded-md shadow-lg`}
          >
            🎙 Listening...
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
