import React, { useState, useEffect } from "react";
import { useAppContext } from "../context/AppContext";

/**
 * SalarySettings:
 * - Editable hourlyRate, multipliers, deductions
 * - Live recalculation previews
 * - Save to AppContext
 */

export default function SalarySettings() {
  const { state, dispatch } = useAppContext();
  const s = state.settings;

  const [form, setForm] = useState({
    hourlyRate: s.hourlyRate || 100,
    dailyRate: s.dailyRate || (s.hourlyRate || 100) * 8,
    ot1Multiplier: s.ot1Multiplier || 1.25,
    ot2Multiplier: s.ot2Multiplier || 1.5,
    nightDiffPct: s.nightDiffPct || 0.1,
    combinedOtNdPct: s.combinedOtNdPct || 0.35,
    deductions: { ...s.deductions },
  });

  useEffect(() => {
    // keep dailyRate aligned if hourlyRate changes and user didn't manually edit dailyRate
    setForm((prev) => ({ ...prev, dailyRate: prev.hourlyRate * 8 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.hourlyRate]); // only when hourlyRate changes

  const update = (key, val) => setForm((p) => ({ ...p, [key]: val }));

  const updateDeduction = (k, v) =>
    setForm((p) => ({ ...p, deductions: { ...p.deductions, [k]: Number(v) } }));

  const handleSave = () => {
    dispatch({
      type: "SET_SETTINGS",
      payload: {
        hourlyRate: Number(form.hourlyRate),
        dailyRate: Number(form.dailyRate),
        ot1Multiplier: Number(form.ot1Multiplier),
        ot2Multiplier: Number(form.ot2Multiplier),
        nightDiffPct: Number(form.nightDiffPct),
        combinedOtNdPct: Number(form.combinedOtNdPct),
        deductions: { ...form.deductions },
      },
    });
    alert("Salary settings saved.");
  };

  // quick sample calculation for preview
  const preview = () => {
    const hr = Number(form.hourlyRate);
    const sampleRegular = 8 * hr;
    const sampleOT1 = 2 * hr * form.ot1Multiplier;
    const sampleND = 2 * hr * form.nightDiffPct;
    const gross = sampleRegular + sampleOT1 + sampleND;
    const ded = Object.values(form.deductions).reduce((a, b) => a + Number(b || 0), 0);
    return { gross, net: gross - ded };
  };

  const p = preview();

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-3">
        <label className="text-xs">
          Hourly Rate
          <input
            type="number"
            value={form.hourlyRate}
            onChange={(e) => update("hourlyRate", Number(e.target.value))}
            className="w-full mt-1"
          />
        </label>

        <label className="text-xs">
          Daily Rate
          <input
            type="number"
            value={form.dailyRate}
            onChange={(e) => update("dailyRate", Number(e.target.value))}
            className="w-full mt-1"
          />
        </label>

        <label className="text-xs">
          OT1 Multiplier (e.g. 1.25)
          <input
            type="number"
            step="0.01"
            value={form.ot1Multiplier}
            onChange={(e) => update("ot1Multiplier", Number(e.target.value))}
            className="w-full mt-1"
          />
        </label>

        <label className="text-xs">
          OT2 Multiplier (e.g. 1.5)
          <input
            type="number"
            step="0.01"
            value={form.ot2Multiplier}
            onChange={(e) => update("ot2Multiplier", Number(e.target.value))}
            className="w-full mt-1"
          />
        </label>

        <label className="text-xs">
          Night Diff % (decimal)
          <input
            type="number"
            step="0.01"
            value={form.nightDiffPct}
            onChange={(e) => update("nightDiffPct", Number(e.target.value))}
            className="w-full mt-1"
          />
        </label>

        <label className="text-xs">
          Combined OT+ND (decimal)
          <input
            type="number"
            step="0.01"
            value={form.combinedOtNdPct}
            onChange={(e) => update("combinedOtNdPct", Number(e.target.value))}
            className="w-full mt-1"
          />
        </label>
      </div>

      <div className="mt-2">
        <h4 className="text-sm text-cyan-300">Deductions (monthly sample)</h4>
        <div className="grid sm:grid-cols-4 gap-2 mt-2">
          {["sss", "philHealth", "pagIbig", "tax"].map((k) => (
            <label key={k} className="text-xs">
              {k.toUpperCase()}
              <input
                type="number"
                value={form.deductions[k]}
                onChange={(e) => updateDeduction(k, e.target.value)}
                className="w-full mt-1"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs text-gray-400">Sample Gross (8h + 2h OT1 + 2h ND):</div>
          <div className="font-semibold text-emerald-300">₱{p.gross.toFixed(2)}</div>
          <div className="text-xs text-gray-400">Estimated Net after deductions:</div>
          <div className="font-semibold text-amber-300">₱{p.net.toFixed(2)}</div>
        </div>

        <div className="space-x-2">
          <button onClick={handleSave} className="px-3 py-1 rounded bg-cyan-600 text-white text-sm">
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
