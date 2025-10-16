// src/components/SmartTrackerPanel.jsx
import React, { useState, useEffect } from "react";
import dayjs from "dayjs";

export default function SmartTrackerPanel({ onSync, onNotify }) {
  const [date, setDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [timeIn, setTimeIn] = useState("");
  const [timeOut, setTimeOut] = useState("");
  const [ot1In, setOt1In] = useState("");
  const [ot1Out, setOt1Out] = useState("");
  const [ot2In, setOt2In] = useState("");
  const [ot2Out, setOt2Out] = useState("");
  const [rate, setRate] = useState(120);
  const [summary, setSummary] = useState({
    workedMin: 0,
    otMin: 0,
    ndMin: 0,
    totalPay: 0,
    remainingMin: 0,
  });

  const computeMinutes = (start, end) => {
    if (!start || !end) return 0;
    const diff = dayjs(end, "HH:mm").diff(dayjs(start, "HH:mm"), "minute");
    return diff > 0 ? diff : 0;
  };

  const calculate = () => {
    let worked = computeMinutes(timeIn, timeOut);
    let ot1 = computeMinutes(ot1In, ot1Out);
    let ot2 = computeMinutes(ot2In, ot2Out);
    let nd = 0;

    // Night shift differential (10PM–6AM)
    const periods = [
      [timeIn, timeOut],
      [ot1In, ot1Out],
      [ot2In, ot2Out],
    ];
    periods.forEach(([start, end]) => {
      if (start && end) {
        const startH = dayjs(start, "HH:mm").hour();
        const endH = dayjs(end, "HH:mm").hour();
        if (startH >= 22 || endH <= 6) nd += computeMinutes(start, end);
      }
    });

    const basePay = (worked / 60) * rate;
    const otPay = ((ot1 + ot2) / 60) * rate * 1.25;
    const ndPay = (nd / 60) * rate * 0.1;
    const nsOTBonus = nd > 0 ? ((ot1 + ot2) / 60) * rate * 0.1 : 0;

    const total = basePay + otPay + ndPay + nsOTBonus;
    const remaining = Math.max(540 - worked, 0); // 9 hrs goal

    const newSummary = {
      workedMin: worked,
      otMin: ot1 + ot2,
      ndMin: nd,
      totalPay: Math.round(total),
      remainingMin: remaining,
      rate,
      date,
    };

    setSummary(newSummary);
    onSync?.(newSummary);
  };

  useEffect(() => {
    calculate();
  }, [timeIn, timeOut, ot1In, ot1Out, ot2In, ot2Out, rate]);

  return (
    <div className="bg-slate-800/60 p-6 rounded-2xl w-full text-gray-200 shadow-lg backdrop-blur">
      <h2 className="text-xl font-semibold mb-4 text-teal-400">🕒 Smart Time Tracker</h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div>
          <label className="text-sm">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-slate-900 border border-slate-600 rounded-md px-2 py-1 text-sm"
          />
        </div>
        <div>
          <label className="text-sm">Base Rate (₱/hr)</label>
          <input
            type="number"
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="w-full bg-slate-900 border border-slate-600 rounded-md px-2 py-1 text-sm"
          />
        </div>
        <div>
          <label className="text-sm">Time In</label>
          <input
            type="time"
            value={timeIn}
            onChange={(e) => setTimeIn(e.target.value)}
            className="w-full bg-slate-900 border border-slate-600 rounded-md px-2 py-1 text-sm"
          />
        </div>
        <div>
          <label className="text-sm">Time Out</label>
          <input
            type="time"
            value={timeOut}
            onChange={(e) => setTimeOut(e.target.value)}
            className="w-full bg-slate-900 border border-slate-600 rounded-md px-2 py-1 text-sm"
          />
        </div>

        <div>
          <label className="text-sm">OT1 In</label>
          <input
            type="time"
            value={ot1In}
            onChange={(e) => setOt1In(e.target.value)}
            className="w-full bg-slate-900 border border-slate-600 rounded-md px-2 py-1 text-sm"
          />
        </div>
        <div>
          <label className="text-sm">OT1 Out</label>
          <input
            type="time"
            value={ot1Out}
            onChange={(e) => setOt1Out(e.target.value)}
            className="w-full bg-slate-900 border border-slate-600 rounded-md px-2 py-1 text-sm"
          />
        </div>

        <div>
          <label className="text-sm">OT2 In</label>
          <input
            type="time"
            value={ot2In}
            onChange={(e) => setOt2In(e.target.value)}
            className="w-full bg-slate-900 border border-slate-600 rounded-md px-2 py-1 text-sm"
          />
        </div>
        <div>
          <label className="text-sm">OT2 Out</label>
          <input
            type="time"
            value={ot2Out}
            onChange={(e) => setOt2Out(e.target.value)}
            className="w-full bg-slate-900 border border-slate-600 rounded-md px-2 py-1 text-sm"
          />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
        <div>
          <p className="text-gray-400">Worked:</p>
          <p className="font-mono text-lg text-green-400">
            {(summary.workedMin / 60).toFixed(2)}h
          </p>
        </div>
        <div>
          <p className="text-gray-400">OT Hours:</p>
          <p className="font-mono text-lg text-yellow-400">
            {(summary.otMin / 60).toFixed(2)}h
          </p>
        </div>
        <div>
          <p className="text-gray-400">Night Diff:</p>
          <p className="font-mono text-lg text-purple-400">
            {(summary.ndMin / 60).toFixed(2)}h
          </p>
        </div>
        <div>
          <p className="text-gray-400">Total Pay:</p>
          <p className="font-mono text-lg text-cyan-400">
            ₱{summary.totalPay.toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}
