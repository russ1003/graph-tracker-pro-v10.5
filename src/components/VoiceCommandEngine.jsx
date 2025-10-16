// src/components/VoiceCommandEngine.jsx
import React, { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import { runMacroAction } from "../utils/macroRunner";
import { saveBackup } from "../utils/backupManager";

export default function VoiceCommandEngine() {
  const { dispatch } = useAppContext();
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [recognition, setRecognition] = useState(null);

  // Initialize speech recognition
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn("Voice commands not supported in this browser.");
      setSupported(false);
      return;
    }
    const recog = new SpeechRecognition();
    recog.continuous = true;
    recog.interimResults = false;
    recog.lang = "en-US";

    recog.onstart = () => setListening(true);
    recog.onend = () => setListening(false);
    recog.onerror = (e) => console.error("Speech error:", e);
    recog.onresult = (event) => {
      const text = event.results[event.resultIndex][0].transcript.trim();
      handleVoiceCommand(text);
      setTranscript(text);
    };

    setRecognition(recog);
    setSupported(true);
  }, []);

  const startListening = () => recognition?.start();
  const stopListening = () => recognition?.stop();

  const notify = (msg) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("Graph Tracker", { body: msg });
    }
  };

  const handleVoiceCommand = (speech) => {
    const command = speech.toLowerCase();

    console.log("[Voice] Command received:", command);

    if (command.includes("start") && command.includes("timer")) {
      runMacroAction("startTimer");
      notify("Timer started");
    } else if (command.includes("pause")) {
      runMacroAction("pauseTimer");
      notify("Timer paused");
    } else if (command.includes("stop")) {
      runMacroAction("stopTimer");
      notify("Timer stopped");
    } else if (command.includes("dashboard")) {
      runMacroAction("openPanel:dashboard");
      notify("Opening dashboard");
    } else if (command.includes("tracker")) {
      runMacroAction("openPanel:tracker");
      notify("Opening tracker");
    } else if (command.includes("settings")) {
      runMacroAction("openPanel:settings");
      notify("Opening settings");
    } else if (command.startsWith("add note")) {
      const note = command.replace("add note", "").trim();
      dispatch({
        type: "ADD_JOURNAL_NOTE",
        payload: { text: note, date: new Date().toISOString() },
      });
      saveBackup({ type: "note", text: note, timestamp: Date.now() });
      notify("Note added");
    } else {
      notify(`Unrecognized: ${speech}`);
    }

    dispatch({
      type: "SET_LAST_MACRO_EVENT",
      payload: {
        name: `Voice: ${speech}`,
        action: "voiceCommand",
        origin: "Voice",
        triggeredAt: Date.now(),
      },
    });
  };

  return (
    <div className="fixed bottom-5 left-5 z-[9999]">
      {supported ? (
        <button
          onClick={listening ? stopListening : startListening}
          className={`px-4 py-2 rounded-xl text-sm shadow-md transition-all border ${
            listening
              ? "bg-cyan-500/30 border-cyan-400/40 text-cyan-100 animate-pulse"
              : "bg-slate-700/30 border-slate-600 text-slate-300 hover:bg-slate-600/40"
          }`}
        >
          🎤 {listening ? "Listening..." : "Activate Voice"}
        </button>
      ) : (
        <div className="text-xs text-red-400">
          Voice commands not supported in this browser.
        </div>
      )}

      {transcript && (
        <div className="mt-2 text-[11px] text-slate-400 italic">
          “{transcript}”
        </div>
      )}
    </div>
  );
}
