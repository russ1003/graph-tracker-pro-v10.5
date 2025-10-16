import React, { useState } from "react";
import { useAppContext } from "../context/AppContext";
import { v4 as uuidv4 } from "uuid";

/**
 * MacroEditorPanel:
 * - Add / Edit macros (simple JSON actions)
 * - Assign keyboard shortcut string (simple storage, no global binding logic here)
 * - Integration point: when macro triggered, app can read macros and execute
 */

export default function MacroEditorPanel() {
  const { state, dispatch } = useAppContext();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", command: "", shortcut: "", actions: "" });

  const startAdd = () => {
    setEditing(null);
    setForm({ name: "", command: "", shortcut: "", actions: "" });
  };

  const save = () => {
    if (!form.name) return alert("Name required");
    const macro = {
      id: editing ? editing.id : `m-${uuidv4()}`,
      name: form.name,
      command: form.command,
      shortcut: form.shortcut,
      actions: form.actions ? form.actions.split(";").map(a => a.trim()) : [],
    };
    if (editing) {
      dispatch({ type: "UPDATE_MACRO", payload: macro });
    } else {
      dispatch({ type: "ADD_MACRO", payload: macro });
    }
    setForm({ name: "", command: "", shortcut: "", actions: "" });
  };

  const edit = (m) => {
    setEditing(m);
    setForm({ name: m.name, command: m.command, shortcut: m.shortcut, actions: m.actions.join(";") });
  };

  const remove = (id) => {
    if (!confirm("Remove macro?")) return;
    dispatch({ type: "REMOVE_MACRO", payload: id });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-cyan-300 font-semibold">Macros & Shortcuts</h3>
        <button onClick={startAdd} className="px-3 py-1 rounded bg-slate-800 text-sm">New Macro</button>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <input placeholder="Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
        <input placeholder="Command (eg: start_shift)" value={form.command} onChange={e => setForm({...form, command: e.target.value})} />
        <input placeholder="Shortcut (eg: Ctrl+Alt+S)" value={form.shortcut} onChange={e => setForm({...form, shortcut: e.target.value})} />
        <input placeholder="Actions (semicolon separated)" value={form.actions} onChange={e => setForm({...form, actions: e.target.value})} />
      </div>
      <div>
        <button onClick={save} className="px-3 py-1 rounded bg-cyan-600 text-white">Save Macro</button>
      </div>

      <div className="mt-4">
        <h4 className="text-sm text-gray-300">Existing Macros</h4>
        <ul className="mt-2 space-y-2">
          {state.macros.map(m => (
            <li key={m.id} className="p-3 bg-slate-800/50 rounded flex justify-between items-center">
              <div>
                <div className="font-semibold">{m.name}</div>
                <div className="text-xs text-gray-400">{m.command} • {m.shortcut}</div>
                <div className="text-xs text-gray-500 mt-1">Actions: {m.actions.join(", ")}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => edit(m)} className="px-2 py-1 rounded bg-yellow-600 text-black text-sm">Edit</button>
                <button onClick={() => remove(m.id)} className="px-2 py-1 rounded bg-red-700 text-white text-sm">Remove</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
