// ExportButtons.jsx
import React from "react";
import { exportToXLSX, exportToCSV, exportToPDF } from "../utils/ExportTools";

/**
 * props:
 *   rows - array of objects
 *   filename - base filename
 */
export default function ExportButtons({ rows = [], filename = "gtp_report" }) {
  const columns = rows.length ? Object.keys(rows[0]).map(k => ({ header: k, key: k })) : [];

  return (
    <div className="flex gap-2">
      <button onClick={() => exportToXLSX(rows, filename)} className="px-3 py-1 rounded bg-cyan-600 text-white">Export XLSX</button>
      <button onClick={() => exportToCSV(rows, filename)} className="px-3 py-1 rounded bg-amber-600 text-white">Export CSV</button>
      <button onClick={() => exportToPDF(columns, rows, filename)} className="px-3 py-1 rounded bg-violet-600 text-white">Export PDF</button>
    </div>
  );
}
