import React from "react";
import { useAppContext } from "../context/AppContext";

/**
 * AboutPanel: shows features, copyright, changelog link
 */

export default function AboutPanel() {
  const { state } = useAppContext();
  return (
    <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-700">
      <h2 className="text-cyan-300 font-semibold">About Graph Tracker Pro</h2>
      <p className="text-xs text-gray-400 mt-2">
        Version: {state.version} • Made by Ruru × ChatGPT • All Rights Reserved.
      </p>

      <div className="mt-4 grid gap-3">
        <div>
          <h4 className="text-sm font-semibold text-gray-100">Core Features</h4>
          <ul className="text-xs text-gray-400 mt-2 list-disc ml-5 space-y-1">
            <li>Manual & Live Time Tracking (Time In/Out, OT1/OT2, Night Shift)</li>
            <li>Breakdown view with formula transparency</li>
            <li>Visual Dashboard with charts & AI insights</li>
            <li>Macros & Shortcuts, Drive Sync placeholders</li>
            <li>PWA-ready, local-first, 3-file rotating backups</li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-100">Changelog (high level)</h4>
          <div className="text-xs text-gray-400 mt-2">
            v11.0 — Core tracker recovery & visual dashboard.<br />
            v11.1 — Dark Neon Pro theme & breakdown wiring.<br />
            v11.2 — Smart Control Core: Salary, Macros, Search, Theme.
          </div>
        </div>

        <div className="text-xs text-gray-500">
          Copyright © {new Date().getFullYear()} Ruru. This build includes many client-side
          computations and local storage. Use Drive Sync to keep backups.
        </div>
      </div>
    </div>
  );
}
