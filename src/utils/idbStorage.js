// src/utils/idbStorage.js
// Minimal IndexedDB wrapper for storing 'sessions' and 'backups'.
// No dependencies required.

const DB_NAME = "GTP_DB";
const DB_VERSION = 1;
const STORE_SESSIONS = "sessions";
const STORE_BACKUPS = "backups";

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onerror = (e) => reject(e.target.error);
    req.onupgradeneeded = (ev) => {
      const db = ev.target.result;
      if (!db.objectStoreNames.contains(STORE_SESSIONS)) {
        db.createObjectStore(STORE_SESSIONS, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORE_BACKUPS)) {
        db.createObjectStore(STORE_BACKUPS, { keyPath: "id" });
      }
    };
    req.onsuccess = (e) => resolve(e.target.result);
  });
}

async function put(storeName, obj) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    const st = tx.objectStore(storeName);
    const r = st.put(obj);
    r.onsuccess = () => resolve(r.result);
    r.onerror = (err) => reject(err);
  });
}

async function getAll(storeName) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readonly");
    const st = tx.objectStore(storeName);
    const r = st.getAll();
    r.onsuccess = () => resolve(r.result);
    r.onerror = (err) => reject(err);
  });
}

async function get(storeName, key) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readonly");
    const st = tx.objectStore(storeName);
    const r = st.get(key);
    r.onsuccess = () => resolve(r.result);
    r.onerror = (err) => reject(err);
  });
}

async function remove(storeName, key) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    const st = tx.objectStore(storeName);
    const r = st.delete(key);
    r.onsuccess = () => resolve(true);
    r.onerror = (err) => reject(err);
  });
}

export { put, getAll, get, remove, STORE_SESSIONS, STORE_BACKUPS };
