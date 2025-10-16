// src/utils/localSummarizer.js
export function summarizeText(text = "") {
  const keywords = {
    happy: ["great", "productive", "awesome", "good"],
    stressed: ["tired", "overworked", "late", "pressure"],
    calm: ["steady", "smooth", "ok", "fine"],
  };
  let mood = "neutral";
  const lower = text.toLowerCase();
  if (keywords.happy.some((k) => lower.includes(k))) mood = "positive";
  if (keywords.stressed.some((k) => lower.includes(k))) mood = "stressed";
  if (keywords.calm.some((k) => lower.includes(k))) mood = "calm";
  return { mood, length: text.split(" ").length };
}
