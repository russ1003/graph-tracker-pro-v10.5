// src/components/InsightsPanel.jsx
import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContext";
import { motion } from "framer-motion";
import { forecast } from "../utils/forecastEngine";

const InsightsPanel = () => {
  const { logs, insightSummary } = useContext(AppContext);
  const [forecastText, setForecastText] = useState("");

  useEffect(() => {
    try {
      const text = forecast(logs || []);
      setForecastText(text);
    } catch (err) {
      console.warn("Forecast error", err);
    }
  }, [logs]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-5 bg-gray-900/40 rounded-2xl shadow-[0_0_12px_var(--accent)] text-gray-100"
    >
      <h2 className="text-lg font-semibold text-[var(--accent)] mb-2">
        📊 AI Insights
      </h2>
      <p className="text-sm leading-relaxed opacity-90">
        {insightSummary || "Analyzing logs…"}  
      </p>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-4 text-[0.9rem] text-gray-300"
      >
        <strong className="text-[var(--accent)]">Forecast:</strong> {forecastText}
      </motion.div>
    </motion.div>
  );
};

export default InsightsPanel;
