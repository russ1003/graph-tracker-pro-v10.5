// src/components/CommandConsole.jsx
import React from "react";
import { motion } from "framer-motion";
import { useAppContext } from "../context/AppContext";

const CommandConsole = () => {
  const ctx = useAppContext() || {};
  const accent = ctx.accent || "#22d3ee";

  const summary = {
    logs: (ctx.logs || []).length,
    running: Boolean(ctx.activeTimer),
    voice: Boolean(ctx.voiceEnabled),
    aiSummarizer: Boolean(ctx.aiSummarizerEnabled),
    locked: Boolean(ctx.locked),
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.2 }}
      style={{
        position: "fixed",
        right: 20,
        top: 80,
        width: 420,
        maxWidth: "calc(100% - 40px)",
        zIndex: 80,
        borderRadius: 12,
        background: "rgba(6,8,15,0.85)",
        border: `1px solid ${accent}22`,
        boxShadow: `0 12px 40px ${accent}20`,
        padding: 14,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <div style={{ color: accent, fontWeight: 700 }}>Command Console</div>
        <div style={{ color: "#94a3b8", fontSize: 12 }}>Read-only</div>
      </div>

      <div style={{ color: "#cbd5e1", fontSize: 13, marginBottom: 8 }}>
        <div>Logs: <strong style={{ color: "#fff" }}>{summary.logs}</strong></div>
        <div>Timer Running: <strong style={{ color: "#fff" }}>{String(summary.running)}</strong></div>
        <div>Voice: <strong style={{ color: "#fff" }}>{String(summary.voice)}</strong></div>
        <div>AI Summarizer: <strong style={{ color: "#fff" }}>{String(summary.aiSummarizer)}</strong></div>
        <div>Locked: <strong style={{ color: "#fff" }}>{String(summary.locked)}</strong></div>
      </div>

      <div style={{ borderTop: "1px solid rgba(255,255,255,0.03)", paddingTop: 8 }}>
        <div style={{ color: "#94a3b8", fontSize: 12, marginBottom: 6 }}>Last AI insight</div>
        <div style={{ color: "#cbd5e1", fontSize: 13, minHeight: 40 }}>
          {ctx.aiInsights && ctx.aiInsights.length > 0
            ? ctx.aiInsights[ctx.aiInsights.length - 1].text
            : "No insights yet"}
        </div>
      </div>
    </motion.div>
  );
};

export default CommandConsole;
