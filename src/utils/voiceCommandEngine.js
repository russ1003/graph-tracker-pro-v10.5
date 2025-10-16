// src/utils/voiceCommandEngine.js
// Lightweight voice command router.
// Expose a start/stop interface and a registerCommand function.
// This module is intentionally small — it delegates to AppContext via custom events.

export function createVoiceEngine({ onCommand = () => {}, enabled = true } = {}) {
  let recognition = null;
  let active = false;

  const support = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
  if (!support) return {
    start: () => {},
    stop: () => {},
    register: () => {},
    isActive: () => false,
  };

  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new Rec();
  recognition.lang = "en-US";
  recognition.continuous = true;
  recognition.interimResults = false;

  recognition.onresult = (ev) => {
    try {
      const last = ev.results[ev.results.length - 1][0].transcript.trim().toLowerCase();
      // simple dispatch
      onCommand(last);
      // also emit a custom event
      window.dispatchEvent(new CustomEvent("voiceCommand", { detail: { text: last } }));
    } catch (e) {}
  };

  recognition.onerror = () => {}; // swallow

  return {
    start: () => {
      if (!recognition || active) return;
      try { recognition.start(); active = true; } catch (e) {}
    },
    stop: () => {
      if (!recognition || !active) return;
      try { recognition.stop(); active = false; } catch (e) {}
    },
    register: (cb) => { /* historical API */ },
    isActive: () => active,
  };
}
