// src/context/AppContext.jsx
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from "react";
import { saveBackup } from "../utils/backupManager";

const AppContext = createContext({});
export const useAppContext = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  // THEME + ACCENT
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");
  const [accent, setAccent] = useState(() => localStorage.getItem("accent") || "#00ffff");

  // ROUTE / NAV (router handles actual route — keep currentPanel for compatibility)
  const [currentPanel, setCurrentPanel] = useState(() => localStorage.getItem("currentPanel") || "tracker");

  // CORE DATA: logs
  const [logs, setLogsRaw] = useState(() => {
    try {
      const raw = localStorage.getItem("gt_logs_v16");
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  });

  // RATES & FINANCE
  const [salaryRate, setSalaryRate] = useState(() => Number(localStorage.getItem("salaryRate_v16") || 228.125));
  const [freelancePay, setFreelancePay] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("freelancePay_v16")) || { currency: "PHP", amount: 0 };
    } catch (e) {
      return { currency: "PHP", amount: 0 };
    }
  });
  const [deductions, setDeductions] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("deductions_v16")) || [];
    } catch (e) {
      return [];
    }
  });

  // KPIS
  const [kpis, setKpis] = useState({});

  // TIMER API registration (TimerPanel registers its functions here)
  const timerAPIRef = useMemo(() => ({ start: null, pause: null, stop: null, getState: null }), []);
  const registerTimerAPI = useCallback((api = {}) => {
    if (api.start) timerAPIRef.start = api.start;
    if (api.pause) timerAPIRef.pause = api.pause;
    if (api.stop) timerAPIRef.stop = api.stop;
    if (api.getState) timerAPIRef.getState = api.getState;
    return timerAPIRef;
  }, [timerAPIRef]);
  const startTimer = (...a) => timerAPIRef.start && timerAPIRef.start(...a);
  const pauseTimer = (...a) => timerAPIRef.pause && timerAPIRef.pause(...a);
  const stopTimer = (...a) => timerAPIRef.stop && timerAPIRef.stop(...a);
  const getTimerState = () => (timerAPIRef.getState ? timerAPIRef.getState() : null);

  // MACROS
  const [macros, setMacros] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("macros_v16")) || [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("macros_v16", JSON.stringify(macros));
    } catch (e) {}
  }, [macros]);

  // expose a simple macro runner on window for compatibility
  useEffect(() => {
    if (typeof window !== "undefined" && !window.__macroEngine) {
      window.__macroEngine = {
        list: () => macros.slice(),
        run: (idOrObj) => {
          const found = typeof idOrObj === "string" ? macros.find((m) => m.id === idOrObj) : idOrObj;
          if (!found) return;
          const { action, payload } = found;
          if (action === "startTimer") return startTimer(payload);
          if (action === "pauseTimer") return pauseTimer(payload);
          if (action === "stopTimer") return stopTimer(payload);
          if (action === "openPanel" && payload?.id) return setCurrentPanel(payload.id);
          window.dispatchEvent(new CustomEvent("macro:run", { detail: found }));
        },
        register: (m) => setMacros((p) => [...p, m]),
        clear: () => setMacros([]),
      };
    }
  }, [macros, startTimer, pauseTimer, stopTimer]);

  // PIN lock
  const [pin, setPin] = useState(() => localStorage.getItem("pin_v16") || "");
  const [locked, setLocked] = useState(false);
  const unlockWithPin = (candidate) => {
    if (!pin) return false;
    if (String(pin) === String(candidate)) {
      setLocked(false);
      pushNotif("Unlocked", "success");
      return true;
    }
    pushNotif("Invalid PIN", "error");
    return false;
  };

  // VOICE / SMART NOTIF FLAGS
  const [voiceEnabled, setVoiceEnabled] = useState(() => localStorage.getItem("voiceEnabled_v16") !== "false");
  const [smartNotifEnabled, setSmartNotifEnabled] = useState(() => localStorage.getItem("smartNotifEnabled_v16") !== "false");

  // NOTIFICATIONS (in-app)
  const [notifications, setNotifications] = useState([]);
  const pushNotif = (msg, type = "info", meta = {}) => {
    const n = { id: Date.now(), msg, type, meta };
    setNotifications((p) => [...p.slice(-10), n]);
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
      try { new Notification(msg); } catch (e) {}
    }
  };

  // backup on logs change
  useEffect(() => {
    try {
      localStorage.setItem("gt_logs_v16", JSON.stringify(logs));
      saveBackup && saveBackup(logs);
    } catch (e) {}
  }, [logs]);

  // LOG helpers
  const parseTimeToMinutes = (t = "") => {
    const parts = String(t).split(":").map((n) => Number(n || 0));
    if (parts.length < 2) return 0;
    return (parts[0] || 0) * 60 + (parts[1] || 0);
  };

  const computeOvertimeAndNight = (duration, timeIn, timeOut) => {
    const normal = 8 * 60;
    const overtime = Math.max(0, duration - normal);
    let nightMinutes = 0;
    try {
      if (timeIn && timeOut) {
        let inMin = parseTimeToMinutes(timeIn);
        let outMin = parseTimeToMinutes(timeOut);
        if (outMin <= inMin) outMin += 24 * 60;
        const nightStart = 22 * 60;
        const nightEnd = 6 * 60 + 24 * 60;
        const start = Math.max(inMin, nightStart);
        const end = Math.min(outMin, nightEnd);
        nightMinutes = Math.max(0, end - start);
      }
    } catch (e) {}
    return { overtime, nightMinutes };
  };

  const computeIncomeForLog = (log) => {
    const duration = Number(log.duration || 0);
    const hours = duration / 60;
    if (log.rateType === "freelance") {
      if (log.freelanceIsDaily) return Number(freelancePay.amount || 0);
      if (Number(freelancePay.amount) > 0) return Number(freelancePay.amount) * hours;
      return salaryRate * hours;
    }
    const base = salaryRate * hours;
    const { overtime, nightMinutes } = computeOvertimeAndNight(duration, log.timeIn, log.timeOut);
    const otPay = (overtime / 60) * salaryRate * 0.25;
    const nightPay = (nightMinutes / 60) * salaryRate * 0.1;
    return Math.round((base + otPay + nightPay) * 100) / 100;
  };

  const addLog = (raw) => {
    const date = raw.date ? new Date(raw.date).toISOString().split("T")[0] : new Date().toISOString().split("T")[0];
    let duration = 0;
    if (raw.duration) duration = Number(raw.duration);
    else if (raw.timeIn && raw.timeOut) {
      let inMin = parseTimeToMinutes(raw.timeIn);
      let outMin = parseTimeToMinutes(raw.timeOut);
      if (outMin <= inMin) outMin += 24 * 60;
      duration = Math.max(0, outMin - inMin);
    }
    const rateType = raw.rateType || "main";
    const income = computeIncomeForLog({ ...raw, duration, rateType });
    const { overtime, nightMinutes } = computeOvertimeAndNight(duration, raw.timeIn, raw.timeOut);
    const normalized = {
      id: raw.id || `log_${Date.now()}`,
      date,
      timeIn: raw.timeIn || null,
      timeOut: raw.timeOut || null,
      duration,
      note: raw.note || "",
      rateType,
      freelanceIsDaily: !!raw.freelanceIsDaily,
      overtimeMinutes: overtime,
      nightMinutes,
      income,
      deduction: Number(raw.deduction || 0),
    };
    setLogsRaw((p) => {
      const n = [...p, normalized];
      try { saveBackup && saveBackup(n); } catch (e) {}
      return n;
    });
    pushNotif("Log added", "success");
    return normalized;
  };

  const setLogs = (arr) => setLogsRaw(Array.isArray(arr) ? arr : []);

  // deductions helpers
  const addDeduction = (d) => {
    const item = { id: `ded_${Date.now()}`, name: d.name, amount: Number(d.amount || 0), recurring: !!d.recurring };
    setDeductions((p) => {
      const next = [...p, item];
      try { localStorage.setItem("deductions_v16", JSON.stringify(next)); } catch (e) {}
      return next;
    });
    return item;
  };
  const removeDeduction = (id) => setDeductions((p) => p.filter((x) => x.id !== id));

  // KPI computation
  const computeKPIs = (list = logs) => {
    if (!Array.isArray(list) || list.length === 0) {
      return {
        totalMinutes: 0,
        totalHours: 0,
        totalOvertime: 0,
        totalNight: 0,
        grossIncome: 0,
        totalDeductions: 0,
        netIncome: 0,
        avgPerDay: 0,
        efficiencyPercent: 0,
        consistencyPercent: 0,
      };
    }
    const totalMinutes = list.reduce((s, l) => s + Number(l.duration || 0), 0);
    const totalOvertime = list.reduce((s, l) => s + Number(l.overtimeMinutes || 0), 0);
    const totalNight = list.reduce((s, l) => s + Number(l.nightMinutes || 0), 0);
    const grossIncome = list.reduce((s, l) => s + Number(l.income || 0), 0);
    const totalDeductions = list.reduce((s, l) => s + Number(l.deduction || 0), 0) + deductions.reduce((s, d) => s + Number(d.amount || 0), 0);
    const netIncome = Math.round((grossIncome - totalDeductions) * 100) / 100;
    const days = new Set(list.map((l) => l.date)).size || 1;
    const avgPerDay = Math.round((totalMinutes / days) * 100) / 100;
    const efficiencyPercent = Math.min(100, Math.round((avgPerDay / (8 * 60)) * 10000) / 100);
    const consistencyPercent = 0; // compute later
    return { totalMinutes, totalHours: Math.round(totalMinutes / 60 * 100) / 100, totalOvertime, totalNight, grossIncome: Math.round(grossIncome * 100) / 100, totalDeductions: Math.round(totalDeductions * 100) / 100, netIncome, avgPerDay, efficiencyPercent, consistencyPercent };
  };

  useEffect(() => {
    setKpis(computeKPIs(logs));
  }, [logs, deductions, salaryRate, freelancePay]);

  // forecast lazy wrapper (optional engine)
  const forecast = async (list = logs) => {
    try {
      const mod = await import("../utils/forecastEngine.js").catch(() => null);
      if (mod && typeof mod.forecast === "function") return mod.forecast(list);
    } catch (e) {}
    return null;
  };

  // persist simple settings
  useEffect(() => localStorage.setItem("theme", theme), [theme]);
  useEffect(() => localStorage.setItem("accent", accent), [accent]);
  useEffect(() => localStorage.setItem("salaryRate_v16", String(salaryRate)), [salaryRate]);
  useEffect(() => localStorage.setItem("freelancePay_v16", JSON.stringify(freelancePay)), [freelancePay]);
  useEffect(() => localStorage.setItem("voiceEnabled_v16", String(voiceEnabled)), [voiceEnabled]);
  useEffect(() => localStorage.setItem("smartNotifEnabled_v16", String(smartNotifEnabled)), [smartNotifEnabled]);
  useEffect(() => localStorage.setItem("currentPanel", currentPanel), [currentPanel]);
  useEffect(() => localStorage.setItem("pin_v16", pin), [pin]);

  // dev helper
  useEffect(() => {
    try {
      window.__appContextRef = {
        logs,
        addLog,
        setLogs,
        computeKPIs,
        pushNotif,
        kpis,
        startTimer,
        pauseTimer,
        stopTimer,
      };
    } catch (e) {}
  }, [logs, kpis]);

  // apply accent CSS var + theme dataset
  useEffect(() => {
    try {
      document.documentElement.style.setProperty("--accent-color", accent);
      document.body.dataset.theme = theme;
    } catch (e) {}
  }, [accent, theme]);

  return (
    <AppContext.Provider value={{
      // theme
      theme,
      setTheme,
      accent,
      setAccent,
      currentPanel,
      setCurrentPanel,

      // data
      logs,
      setLogs,
      addLog,
      salaryRate,
      setSalaryRate,
      freelancePay,
      setFreelancePay,
      deductions,
      addDeduction,
      removeDeduction,

      // kpis / forecast
      kpis,
      computeKPIs,
      forecast,

      // timers
      registerTimerAPI,
      startTimer,
      pauseTimer,
      stopTimer,
      getTimerState,

      // macros
      macros,
      setMacros,

      // notifications / voice
      notifications,
      pushNotif,
      voiceEnabled,
      setVoiceEnabled,
      smartNotifEnabled,
      setSmartNotifEnabled,

      // pin
      pin,
      setPin,
      locked,
      setLocked,
      unlockWithPin,

      // util
      saveBackup,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export default AppContext;
