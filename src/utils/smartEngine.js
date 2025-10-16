// src/utils/smartEngine.js
// Core computation logic for Graph Tracker Pro (Regular, OT, Night Diff, combined OT+ND)
// All arithmetic done in hours and seconds where appropriate.

const SECS = {
  HOUR: 3600,
  MIN: 60,
};

function parseTimeToDate(dateISO, hhmm) {
  // dateISO: '2025-10-14'   hhmm: '08:30' -> Date
  if (!hhmm) return null;
  const [hh, mm] = hhmm.split(":").map((n) => parseInt(n, 10));
  const d = new Date(dateISO + "T00:00:00");
  d.setHours(isNaN(hh) ? 0 : hh, isNaN(mm) ? 0 : mm, 0, 0);
  return d;
}

function secondsBetween(a, b) {
  // accepts Date objects
  if (!a || !b) return 0;
  return Math.max(0, Math.round((b.getTime() - a.getTime()) / 1000));
}

/**
 * computeShiftRecord
 * @param {object} record - { date: 'YYYY-MM-DD', timeIn, timeOut, ot1In, ot1Out, ot2In, ot2Out, nsIn, nsOut, breaks: [{start, end, type}] }
 * @param {number} hourlyRate - numeric per hour
 * @returns computed object with hours and pay breakdown
 */
export function computeShiftRecord(record = {}, hourlyRate = 100) {
  // Build segments: regular period (timeIn -> timeOut) and any OT/NS segments
  const date = record.date || new Date().toISOString().slice(0, 10);
  const inDate = parseTimeToDate(date, record.timeIn);
  const outDate = parseTimeToDate(date, record.timeOut);

  // handle overnight outs (timeOut earlier than timeIn -> next day)
  if (inDate && outDate && outDate.getTime() <= inDate.getTime()) {
    outDate.setDate(outDate.getDate() + 1);
  }

  // build base segment
  const segments = [];
  if (inDate && outDate) segments.push({ start: inDate, end: outDate, tag: "regular" });

  // OT1
  const ot1s = parseTimeToDate(date, record.ot1In);
  const ot1e = parseTimeToDate(date, record.ot1Out);
  if (ot1s && ot1e && ot1e.getTime() <= ot1s.getTime()) ot1e.setDate(ot1e.getDate() + 1);
  if (ot1s && ot1e) segments.push({ start: ot1s, end: ot1e, tag: "ot1" });

  // OT2
  const ot2s = parseTimeToDate(date, record.ot2In);
  const ot2e = parseTimeToDate(date, record.ot2Out);
  if (ot2s && ot2e && ot2e.getTime() <= ot2s.getTime()) ot2e.setDate(ot2e.getDate() + 1);
  if (ot2s && ot2e) segments.push({ start: ot2s, end: ot2e, tag: "ot2" });

  // Night shift (explicit)
  const nsS = parseTimeToDate(date, record.nsIn);
  const nsE = parseTimeToDate(date, record.nsOut);
  if (nsS && nsE && nsE.getTime() <= nsS.getTime()) nsE.setDate(nsE.getDate() + 1);
  if (nsS && nsE) segments.push({ start: nsS, end: nsE, tag: "night" });

  // allow record.segments if already provided as ISO strings
  if (record.segments && Array.isArray(record.segments)) {
    record.segments.forEach((s) => {
      const start = new Date(s.start);
      const end = new Date(s.end);
      if (start && end && end.getTime() > start.getTime()) segments.push({ start, end, tag: s.tag || "manual" });
    });
  }

  // subtract breaks from segments if breaks array provided (breaks are times to exclude)
  // breaks: [{start:'HH:MM', end:'HH:MM', type:'break'|'lunch'}]
  if (record.breaks && record.breaks.length && segments.length) {
    const breakRanges = record.breaks.map((b) => {
      const s = parseTimeToDate(date, b.start);
      const e = parseTimeToDate(date, b.end);
      if (s && e && e.getTime() <= s.getTime()) e.setDate(e.getDate() + 1);
      return { start: s, end: e, type: b.type || "break" };
    });

    // split each segment around breaks (simple approach)
    const processed = [];
    segments.forEach((seg) => {
      let start = seg.start;
      let end = seg.end;
      let cursor = start;
      // sort breaks by start
      const brks = breakRanges.filter((b) => b.end > start && b.start < end).sort((a, b) => a.start - b.start);
      if (!brks.length) {
        processed.push(seg);
        return;
      }
      brks.forEach((b) => {
        if (b.start > cursor) processed.push({ start: cursor, end: b.start, tag: seg.tag });
        cursor = b.end > cursor ? b.end : cursor;
      });
      if (cursor < end) processed.push({ start: cursor, end: end, tag: seg.tag });
    });
    // replace segments
    segments.length = 0;
    processed.forEach((p) => segments.push(p));
  }

  // compute durations and attributes
  let totalSeconds = 0;
  let regularSeconds = 0;
  let otSeconds = 0;
  let nightSeconds = 0; // night diff hours regardless of OT or reg
  let otNightSeconds = 0;

  // helper: detect minute-by-minute if falls in night window 22:00-06:00
  function isNightHour(d) {
    const h = d.getHours();
    return h >= 22 || h < 6;
  }

  segments.forEach((seg) => {
    const segSec = secondsBetween(seg.start, seg.end);
    totalSeconds += segSec;

    // determine OT threshold: regular hours are up to 8 hours in a day; we will compute OT after summing regular candidate time.
    // For simplicity: tag 'regular' considered regular; 'ot1'/'ot2' are OT.
    if (seg.tag === "ot1" || seg.tag === "ot2") {
      otSeconds += segSec;
    } else {
      regularSeconds += segSec;
    }

    // night detection: sum minutes within the segment that are night hours
    // iterate in 1-minute increments (safe enough for day-sized segments)
    let cur = new Date(seg.start.getTime());
    while (cur < seg.end) {
      if (isNightHour(cur)) {
        nightSeconds += 60;
        // if this minute also belongs to an OT segment, we will count towards otNightSeconds later via tag/overlap calculation
      }
      cur = new Date(cur.getTime() + 60 * 1000);
    }

    // if segment tag is 'ot1' or 'ot2', compute how much of that OT segment overlapped night period:
    if (seg.tag === "ot1" || seg.tag === "ot2") {
      let cur2 = new Date(seg.start.getTime());
      let localOTNight = 0;
      while (cur2 < seg.end) {
        if (isNightHour(cur2)) localOTNight += 60;
        cur2 = new Date(cur2.getTime() + 60 * 1000);
      }
      otNightSeconds += localOTNight;
    }
  });

  // Convert seconds -> hours (floating)
  const totalH = totalSeconds / SECS.HOUR;
  const regularH = regularSeconds / SECS.HOUR;
  const otH = otSeconds / SECS.HOUR;
  const nightH = nightSeconds / SECS.HOUR;
  const otNightH = otNightSeconds / SECS.HOUR;

  // If some regular segments pushed above 8 hours (in case user supplied long regular segments),
  // treat the overflow as OT as per standard rules. We'll compute overflow = max(0, regularH - 8).
  let overflowToOT = 0;
  if (regularH > 8) {
    overflowToOT = regularH - 8;
  }

  // adjust regular and ot hours to include overflow
  const adjustedRegularH = Math.max(0, regularH - overflowToOT);
  const adjustedOtH = otH + overflowToOT;

  // Now apply pay rules:
  // - Regular pay: hourlyRate * adjustedRegularH
  // - OT pay base: hourlyRate * adjustedOtH * OT_MULT (OT_MULT = 1.25)
  // - Night diff (ND): applies to ND hours that are not part of OT? We'll calculate:
  //    - ND-only pay for night hours that are not already counted as OT night (ndOnly)
  //    - OT+ND: for OT hours that occur during night, the multiplier is OT (1.25) + ND (0.10) combined = 1.35 (per spec)
  const OT_MULT = 1.25;
  const ND_MULT = 1.10; // +10%
  const OT_ND_MULT = 1.35; // 1.25 + 0.10 => 1.35 (applies for OT concurrent with night)

  // compute breakdown amounts (careful: otNightH is portion of OT that is night)
  const otNightH_clamped = Math.min(otNightH, adjustedOtH); // OT hours that are night cannot exceed total OT hours
  const otNonNightH = Math.max(0, adjustedOtH - otNightH_clamped);

  // ND-only hours (night hours that are NOT OT)
  const ndOnlyH = Math.max(0, nightH - otNightH_clamped);

  const regularPay = adjustedRegularH * hourlyRate;
  const otNonNightPay = otNonNightH * hourlyRate * OT_MULT;
  const otNightPay = otNightH_clamped * hourlyRate * OT_ND_MULT;
  const ndOnlyPay = ndOnlyH * hourlyRate * ND_MULT;

  const grossPay = +(regularPay + otNonNightPay + otNightPay + ndOnlyPay).toFixed(2);

  return {
    date,
    totalSeconds,
    totalH: +totalH.toFixed(4),
    regularH: +adjustedRegularH.toFixed(4),
    otH: +adjustedOtH.toFixed(4),
    nightH: +nightH.toFixed(4),
    otNightH: +otNightH_clamped.toFixed(4),
    ndOnlyH: +ndOnlyH.toFixed(4),
    payments: {
      hourlyRate,
      regularPay: +regularPay.toFixed(2),
      otNonNightPay: +otNonNightPay.toFixed(2),
      otNightPay: +otNightPay.toFixed(2),
      ndOnlyPay: +ndOnlyPay.toFixed(2),
      gross: grossPay,
    },
    segments: segments.map((s) => ({ start: s.start.toISOString(), end: s.end.toISOString(), tag: s.tag })),
    formulas: {
      regular: "regularH × hourlyRate",
      otNonNight: "otNonNightH × hourlyRate × 1.25",
      otNight: "otNightH × hourlyRate × 1.35",
      ndOnly: "ndOnlyH × hourlyRate × 1.10",
      gross: "sum(all above)",
    },
  };
}

/**
 * groupRecordsByCutoff(records, cutoffConfig)
 * records: array of {date:'YYYY-MM-DD', ...}
 * cutoffConfig: { first: {startDay:26, endDay:10}, second: {startDay:11, endDay:25} }
 * returns { cutoff1: [...], cutoff2: [...], monthly: {...} }
 */
export function groupRecordsByCutoff(records = [], cutoffConfig = { first: { startDay: 26, endDay: 10 }, second: { startDay: 11, endDay: 25 } }) {
  // records are expected to contain ISO date strings.
  // For grouping, convert record.date to Date and decide which cutoff they belong to for that record's month/year.
  const res = { cutoff1: [], cutoff2: [], others: [] };
  records.forEach((r) => {
    const d = new Date(r.date + "T00:00:00");
    const dom = d.getDate();
    if (dom >= cutoffConfig.first.startDay || dom <= cutoffConfig.first.endDay) {
      res.cutoff1.push(r);
    } else if (dom >= cutoffConfig.second.startDay && dom <= cutoffConfig.second.endDay) {
      res.cutoff2.push(r);
    } else {
      res.others.push(r);
    }
  });
  return res;
}

export default {
  computeShiftRecord,
  groupRecordsByCutoff,
};
