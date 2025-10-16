// src/components/MacroEditor.jsx
import React, { useState } from "react";
import { useAppContext } from "../context/AppContext";
import { saveBackup } from "../utils/backupManager";

export default function MacroEditor() {
  const { state, dispatch } = useAppContext();
  const [macros, setMacros] = useState(state?.macros || []);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", shortcut: "", action: "" });

  const actions = [
    "startTimer",
    "pauseTimer",
    "stopTimer",
    "openPanel:tracker",
    "openPanel:dashboard",
    "toggleTheme",
    "syncDrive",
    "newJournal",
  ];

  const handleSave = () => {
    if (!form.name || !form.shortcut || !form.action) return;
    let updated = [];

    if (editing) {
      updated = macros.map((m) => (m.id === editing ? { ...form, id: editing } : m));
      setEditing(null);
    } else {
      updated = [...macros, { ...form, id: Date.now() }];
    }

    setMacros(updated);
    dispatch({ type: "SET_MACROS", payload: updated });
    saveBackup({ type: "macros", data: updated, timestamp: Date.now() });
    setForm({ name: "", shortcut: "", action: "" });
  };

  const handleDelete = (id) => {
    const updated = macros.filter((m) => m.id !== id);
    setMacros(updated);
    dispatch({ type: "SET_MACROS", payload: updated });
  };

  const handleEdit = (macro) => {
    setForm(macro);
    setEditing(macro.id);
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#050a1a] to-[#02050d] text-slate-100 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-cyan-300">Macro Editor</h2>
          <button
            onClick={() => setForm({ name: "", shortcut: "", action: "" })}
            className="px-3 py-1 bg-cyan-500/20 border border-cyan-500/40 rounded hover:bg-cyan-500/30 text-xs"
          >
            New Macro
          </button>
        </div>

        {/* Form */}
        <div className="p-4 rounded-lg bg-[#081226] border border-slate-700 space-y-3">
          <input
            placeholder="Macro Name"
            className="w-full bg-[#0b1a33] border border-slate-700 rounded px-3 py-2 text-sm"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            placeholder="Shortcut (Ctrl+Alt+S)"
            className="w-full bg-[#0b1a33] border border-slate-700 rounded px-3 py-2 text-sm"
            value={form.shortcut}
            onChange={(e) => setForm({ ...form, shortcut: e.target.value })}
          />
          <select
            className="w-full bg-[#0b1a33] border border-slate-700 rounded px-3 py-2 text-sm"
            value={form.action}
            onChange={(e) => setForm({ ...form, action: e.target.value })}
          >
            <option value="">Select Action</option>
            {actions.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>

          <button
            onClick={handleSave}
            className="px-4 py-2 bg-cyan-500/20 border border-cyan-500/40 rounded hover:bg-cyan-500/30 text-sm"
          >
            {editing ? "Update Macro" : "Save Macro"}
          </button>
        </div>

        {/* Macro List */}
        <div className="rounded-lg border border-slate-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#0e1b33] text-slate-300 text-xs uppercase">
              <tr>
                <th className="text-left px-3 py-2">Name</th>
                <th className="text-left px-3 py-2">Shortcut</th>
                <th className="text-left px-3 py-2">Action</th>
                <th className="text-right px-3 py-2">Edit</th>
              </tr>
            </thead>
            <tbody>
              {macros.length > 0 ? (
                macros.map((m) => (
                  <tr key={m.id} className="border-t border-slate-800 hover:bg-[#0b1830] transition">
                    <td className="px-3 py-2 text-cyan-300 font-medium">{m.name}</td>
                    <td className="px-3 py-2 text-slate-300">{m.shortcut}</td>
                    <td className="px-3 py-2 text-slate-300">{m.action}</td>
                    <td className="px-3 py-2 text-right">
                      <button
                        onClick={() => handleEdit(m)}
                        className="px-2 py-1 text-xs bg-yellow-500/20 border border-yellow-500/40 rounded mr-2"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(m.id)}
                        className="px-2 py-1 text-xs bg-red-500/20 border border-red-500/40 rounded"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="text-center py-6 text-slate-500">
                    No macros defined yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
