// src/utils/backupManager.js
import { showToast } from "./toast";

const STORAGE_KEY = "graph_backups_v3";

export function saveBackup(data) {
  try {
    const backups = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    backups.unshift({
      id: Date.now(),
      timestamp: new Date().toISOString(),
      data,
    });
    if (backups.length > 3) backups.pop();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(backups));
    showToast("Backup saved", "success");
  } catch (err) {
    console.error("Backup save error:", err);
    showToast("Backup failed", "error");
  }
}

export function loadBackup() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    showToast("Backup load failed", "error");
    return [];
  }
}

export function autoRotateBackups(data) {
  saveBackup(data);
  showToast("Auto backup rotation complete", "info");
}

export function exportBackup() {
  try {
    const backups = loadBackup();
    const blob = new Blob([JSON.stringify(backups, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "graph-backup.json";
    a.click();
    showToast("Backup exported", "success");
  } catch (err) {
    showToast("Export failed", "error");
  }
}

export async function importBackup(file) {
  try {
    const text = await file.text();
    const imported = JSON.parse(text);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(imported));
    showToast("Backup imported successfully", "success");
  } catch (err) {
    console.error("Import error:", err);
    showToast("Backup import failed", "error");
  }
}

export function clearBackups() {
  localStorage.removeItem(STORAGE_KEY);
  showToast("All backups cleared", "warning");
}
