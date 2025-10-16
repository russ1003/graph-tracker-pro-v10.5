/**
 * Simple timer registry
 * - Timer components (e.g., TimerPanel) call registerTimerAPI({ start, pause, stop, getState })
 * - Consumers call getTimerAPI() to use the API
 * - Also writes to window.__GTP_TIMER_API__ for legacy access
 */

let _api = null;

export function registerTimerAPI(api = {}) {
  _api = api;
  try {
    window.__GTP_TIMER_API__ = api;
  } catch (e) {
    // ignore
  }
}

export function getTimerAPI() {
  return _api || (typeof window !== "undefined" ? window.__GTP_TIMER_API__ : null);
}
