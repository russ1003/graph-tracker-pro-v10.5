import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";

export default function JournalPanel() {
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("Saved");

  useEffect(() => {
    const saved = localStorage.getItem("journalNote");
    if (saved) setNote(saved);
  }, []);

  const handleSave = () => {
    localStorage.setItem("journalNote", note);
    setStatus("Saved");
    setTimeout(() => setStatus("Idle"), 2000);
  };

  return (
    <div className="space-y-4 text-gray-300">
      <h2 className="text-xl font-semibold text-cyan-400">Daily Journal</h2>
      <textarea
        value={note}
        onChange={(e) => { setNote(e.target.value); setStatus("Editing"); }}
        className="w-full h-60 bg-slate-900/70 border border-slate-700 p-3 rounded-lg text-gray-100 focus:ring-2 focus:ring-cyan-500 focus:outline-none resize-none"
        placeholder="Write your thoughts, summary, or notes here..."
      />
      <div className="flex justify-between items-center">
        <button
          onClick={handleSave}
          className="flex items-center gap-2 bg-cyan-700/50 hover:bg-cyan-600/60 px-4 py-2 rounded-lg text-sm font-medium transition-all"
        >
          <Save size={16} /> Save Journal
        </button>
        <span className="text-xs text-gray-500">Status: {status}</span>
      </div>
    </div>
  );
}
