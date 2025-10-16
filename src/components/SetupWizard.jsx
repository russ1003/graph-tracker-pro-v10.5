import React, { useState, useEffect } from "react";

export default function SetupWizard({ onComplete }) {
  const [form, setForm] = useState({
    name: "",
    hourlyRate: 100,
    cutoffStart: "2025-10-01",
    cutoffEnd: "2025-10-15",
    timezone: "Asia/Manila",
    theme: "dark-neon",
  });

  const [step, setStep] = useState(1);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = () => {
    localStorage.setItem("userConfig", JSON.stringify(form));
    onComplete?.();
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-gradient-to-b from-slate-950 to-slate-900 text-gray-200 p-6">
      <div className="bg-slate-900/70 border border-cyan-700 rounded-2xl shadow-2xl p-8 max-w-lg w-full space-y-6">
        <h2 className="text-xl font-bold text-cyan-400 text-center">
          Setup Wizard — Step {step} / 3
        </h2>

        {step === 1 && (
          <div className="space-y-4">
            <label className="block text-sm">Display Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Your Name"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-gray-100"
            />

            <label className="block text-sm mt-4">Hourly Rate (₱)</label>
            <input
              name="hourlyRate"
              type="number"
              value={form.hourlyRate}
              onChange={handleChange}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-gray-100"
            />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <label className="block text-sm">Cutoff Range</label>
            <div className="flex gap-2">
              <input
                name="cutoffStart"
                type="date"
                value={form.cutoffStart}
                onChange={handleChange}
                className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-gray-100 w-1/2"
              />
              <input
                name="cutoffEnd"
                type="date"
                value={form.cutoffEnd}
                onChange={handleChange}
                className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-gray-100 w-1/2"
              />
            </div>

            <label className="block text-sm mt-4">Timezone</label>
            <select
              name="timezone"
              value={form.timezone}
              onChange={handleChange}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-gray-100"
            >
              <option>Asia/Manila</option>
              <option>Asia/Tokyo</option>
              <option>Asia/Singapore</option>
              <option>America/New_York</option>
              <option>Europe/London</option>
            </select>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <label className="block text-sm">Theme</label>
            <select
              name="theme"
              value={form.theme}
              onChange={handleChange}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-gray-100"
            >
              <option value="dark-neon">Dark Neon</option>
              <option value="light">Light</option>
              <option value="matrix">Matrix Green</option>
            </select>

            <div className="text-sm text-gray-400 mt-4">
              ⚙️ Once complete, your setup will be saved locally and applied to all panels.
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center pt-4">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-gray-300 text-sm"
            >
              ← Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 rounded-lg text-white text-sm"
            >
              Next →
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              className="px-4 py-2 bg-green-600 hover:bg-green-500 rounded-lg text-white text-sm"
            >
              Finish ✅
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
