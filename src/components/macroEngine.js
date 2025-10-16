// src/utils/macroEngine.js
// Simple macro registry: { id, keys, actionName, payload }
// Exposes register, run, import/export and binds to global keydown
const macros = [];

function normalizeKeys(keys = []) {
  return keys.map(k => k.toLowerCase()).sort().join("+");
}

let active = true;

function onKeyDown(e) {
  if (!active) return;
  const parts = [];
  if (e.ctrlKey) parts.push("ctrl");
  if (e.altKey) parts.push("alt");
  if (e.shiftKey) parts.push("shift");
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key.toLowerCase();
  parts.push(k);
  const norm = normalizeKeys(parts);
  for (const m of macros) {
    if (normalizeKeys(m.keys) === norm) {
      try {
        if (m.action && typeof window.__appContextRef?.[m.action] === "function") {
          window.__appContextRef[m.action](m.payload);
        } else {
          // fallback: dispatch simple custom event
          window.dispatchEvent(new CustomEvent("macro:run", { detail: m }));
        }
      } catch (e) {}
      e.preventDefault();
      break;
    }
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("keydown", onKeyDown);
  // expose for UI
  window.__macroEngine = {
    register: (macro) => {
      macros.push(macro);
      return macro;
    },
    run: (idOrObj) => {
      const m = typeof idOrObj === "string" ? macros.find(x => x.id === idOrObj) : idOrObj;
      if (!m) return;
      try {
        if (m.action && typeof window.__appContextRef?.[m.action] === "function") {
          window.__appContextRef[m.action](m.payload);
        } else {
          window.dispatchEvent(new CustomEvent("macro:run", { detail: m }));
        }
      } catch (e) {}
    },
    exportMacros: () => JSON.parse(JSON.stringify(macros)),
    importMacros: (arr) => {
      if (!Array.isArray(arr)) return;
      arr.forEach(a => macros.push(a));
    },
    list: () => macros.slice(),
    clear: () => { macros.length = 0; },
  };
}

export { macros as _macros };
