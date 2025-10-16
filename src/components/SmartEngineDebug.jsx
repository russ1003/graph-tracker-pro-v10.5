import React from "react";

export default function SmartEngineDebug({ data }) {
  return (
    <div className="bg-[#081226] p-4 rounded-lg border border-cyan-800/30 text-xs text-gray-200">
      <div className="text-cyan-300 font-medium mb-2">🧠 Smart Engine Debug</div>
      <pre className="text-xs overflow-x-auto">{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}
