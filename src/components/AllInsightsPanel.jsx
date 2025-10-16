import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppContext } from "../context/AppContext";
import { Brain, Zap } from "lucide-react";

const AIInsightPanel = () => {
  const { aiInsights, accent } = useAppContext();

  if (!aiInsights || aiInsights.length === 0)
    return (
      <div className="p-6 bg-gray-900/70 text-gray-400 rounded-2xl text-center border border-gray-800">
        <Brain className="inline-block w-6 h-6 mb-2 opacity-60" />
        <p>No AI insights yet. Start tracking to see smart summaries here.</p>
      </div>
    );

  const glow = `0 0 20px ${accent}, 0 0 40px ${accent}55`;

  return (
    <motion.div
      className="p-6 bg-gray-900/70 text-white rounded-2xl shadow-lg"
      style={{ boxShadow: glow }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Zap className="w-5 h-5 text-yellow-400" /> AI Insights
        </h2>
        <span className="text-sm text-gray-400">
          {new Date().toLocaleDateString()}
        </span>
      </div>

      <AnimatePresence>
        {aiInsights
          .slice()
          .reverse()
          .map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="mb-3 p-3 bg-gray-800/70 rounded-lg border border-gray-700 hover:border-gray-600 transition"
            >
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-400">{item.date}</span>
                <Brain className="w-4 h-4 text-cyan-400" />
              </div>
              <p className="mt-2 text-gray-200 text-sm">{item.text}</p>
            </motion.div>
          ))}
      </AnimatePresence>
    </motion.div>
  );
};

export default AIInsightPanel;
