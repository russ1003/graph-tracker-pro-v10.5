// VoiceMacroPanel.jsx
import React, { useState, useEffect, useRef } from "react";
import { useData } from "../context/DataContext";

/**
 * Simple voice command mapping:
 * - "start shift" => starts timer (emit event to parent via DataContext or global event)
 * - "stop shift" => stops and saves
 * - "add log" => opens manual log panel (UI responsibility)
 *
 * Macros: simple JSON list stored in localStorage or DataContext.settings.macros
 */

export default function VoiceMacroPanel() {
  const { state } = useData();
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const rec = new SpeechRecognition();
    rec.interimResults = true;
    rec.lang = "en-US";
    rec.onresult = (e) => {
      const text = Array.from(e.results).map(r => r[0].transcript).join("");
      setTranscript(text);
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  const startListening = () => {
    if (!recognitionRef.current) return alert("SpeechRecognition not supported in this browser.");
    try {
      recognitionRef.current.start();
      setListening(true);
    } catch (e) {
      console.warn("recognition start error", e);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) recognitionRef.current.stop();
    setListening(false);
  };

  const clearTranscript = () => setTranscript("");

  // Basic command parsing:
  useEffect(() => {
    if (!transcript) return;
    const t = transcript.toLowerCase();
    if (t.includes("start shift")) {
      window.dispatchEvent(new CustomEvent("gtp:voice", { detail: { action: "startShift" } }));
      setTranscript("");
    } else if (t.includes("stop shift")) {
      window.dispatchEvent(new CustomEvent("gtp:voice", { detail: { action: "stopShift" } }));
      setTranscript("");
    } else if (t.includes("add log")) {
      window.dispatchEvent(new CustomEvent("gtp:voice", { detail: { action: "openManualLog" } }));
      setTranscript("");
    }
    // Additional macros can be detected similarly
  }, [transcript]);

  return (
    <div className="bg-slate-800/60 p-3 rounded border border-slate-700">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-cyan-300 font-semibold">Voice & Macros</div>
          <div className="text-xs text-gray-400">Commands: "start shift", "stop shift", "add log"</div>
        </div>
        <div className="flex gap-2">
          {!listening ? (
            <button onClick={startListening} className="px-3 py-1 bg-emerald-600 rounded">Start</button>
          ) : (
            <button onClick={stopListening} className="px-3 py-1 bg-amber-600 rounded">Stop</button>
          )}
          <button onClick={clearTranscript} className="px-3 py-1 bg-slate-700 rounded">Clear</button>
        </div>
      </div>

      <div className="mt-3 text-sm text-gray-200 bg-slate-900 p-2 rounded">
        <div className="text-xs text-gray-400">Transcript</div>
        <div className="mt-1">{transcript || <span className="text-gray-500">No input yet</span>}</div>
      </div>
    </div>
  );
}
