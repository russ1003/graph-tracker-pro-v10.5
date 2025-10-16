/**
 * indexedBackupManager
 * - 3 rotating backup slots in IndexedDB
 * - openDB / put / get / list / restore
 *
 * Simple vanilla IndexedDB utility (no external lib)
 */

const DB_NAME = "gtp_backups_db";
const STORE = "backups_store";
const DB_VER = 1;
const SLOTS = 3;

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "slot" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveRotatingBackup(stateObj) {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);

    // read existing entries
    const getAllReq = store.getAll();
    const existing = await new Promise((res, rej) => {
      getAllReq.onsuccess = () => res(getAllReq.result || []);
      getAllReq.onerror = () => rej(getAllReq.error);
    });

    // create a mapping by slot index
    const bySlot = new Array(SLOTS).fill(null);
    existing.forEach((r) => {
      if (Number.isInteger(r.slot) && r.slot >= 0 && r.slot < SLOTS) bySlot[r.slot] = r;
    });

    // shift: slot 1 -> 2, 0 -> 1
    for (let i = SLOTS - 1; i > 0; i--) {
      const prev = bySlot[i - 1];
      if (prev) {
        await new Promise((res, rej) => {
          const put = store.put({ ...prev, slot: i });
          put.onsuccess = () => res(true);
          put.onerror = () => rej(put.error);
        });
      } else {
        // remove maybe old one
        await new Promise((res) => {
          const del = store.delete(i);
          del.onsuccess = () => res(true);
          del.onerror = () => res(true);
        });
      }
    }

    // store new state at slot 0
    const payload = { slot: 0, ts: Date.now(), state: stateObj };
    await new Promise((res, rej) => {
      const put = store.put(payload);
      put.onsuccess = () => res(true);
      put.onerror = () => rej(put.error);
    });

    await tx.complete;
    db.close();
    return true;
  } catch (e) {
    console.warn("saveRotatingBackup error", e);
    return false;
  }
}

export async function listBackups() {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE, "readonly");
    const store = tx.objectStore(STORE);
    const all = await new Promise((res, rej) => {
      const r = store.getAll();
      r.onsuccess = () => res(r.result || []);
      r.onerror = () => rej(r.error);
    });
    db.close();
    // sort by slot ascending
    return all.sort((a, b) => a.slot - b.slot);
  } catch (e) {
    console.warn("listBackups error", e);
    return [];
  }
}

export async function loadBackup(slot = 0) {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE, "readonly");
    const store = tx.objectStore(STORE);
    const res = await new Promise((res, rej) => {
      const r = store.get(slot);
      r.onsuccess = () => res(r.result || null);
      r.onerror = () => rej(r.error);
    });
    db.close();
    return res ? res.state : null;
  } catch (e) {
    console.warn("loadBackup error", e);
    return null;
  }
}
