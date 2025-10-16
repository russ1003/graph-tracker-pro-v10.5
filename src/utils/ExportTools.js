// ExportTools.js
// Utilities for CSV / XLSX / PDF exports used by Breakdown & Dashboard.
// Requires: xlsx, file-saver, jspdf
import { saveAs } from "file-saver";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import 'jspdf-autotable';

/**
 * exportToXLSX
 * rows: array of objects
 * filename: string (no extension)
 */
export function exportToXLSX(rows, filename = "report") {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
  const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  saveAs(new Blob([wbout], { type: "application/octet-stream" }), `${filename}.xlsx`);
}

/**
 * exportToCSV
 */
export function exportToCSV(rows, filename = "report") {
  const ws = XLSX.utils.json_to_sheet(rows);
  const csv = XLSX.utils.sheet_to_csv(ws);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  saveAs(blob, `${filename}.csv`);
}

/**
 * exportToPDF - simple table snapshot
 * columns: [{ header, key }]
 * rows: array of objects
 */
export function exportToPDF(columns, rows, filename = "report") {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const head = [columns.map(c => c.header)];
  const body = rows.map(r => columns.map(c => String(r[c.key] ?? "")));
  doc.autoTable({
    head,
    body,
    startY: 40,
    theme: "striped",
    styles: { fontSize: 9 },
    headStyles: { fillColor: [6, 182, 212] },
  });
  doc.save(`${filename}.pdf`);
}
