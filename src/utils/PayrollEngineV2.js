export function computeLogV2(log, settings = {}) {
  const base = settings.hourlyRate || 100;
  const diff = (t1, t2) => {
    const [h1, m1] = t1.split(":").map(Number);
    const [h2, m2] = t2.split(":").map(Number);
    return (h2 * 60 + m2) - (h1 * 60 + m1);
  };

  let totalMinutes = diff(log.timeIn, log.timeOut);
  let otMinutes = log.ot1In && log.ot1Out ? diff(log.ot1In, log.ot1Out) : 0;
  let ot2Minutes = log.ot2In && log.ot2Out ? diff(log.ot2In, log.ot2Out) : 0;
  let ndMinutes = log.nsIn && log.nsOut ? diff(log.nsIn, log.nsOut) : 0;

  const regularPay = (totalMinutes / 60) * base;
  const otPay = (otMinutes / 60) * base * 1.25;
  const ot2Pay = (ot2Minutes / 60) * base * 1.5;
  const ndPay = (ndMinutes / 60) * base * 0.10;
  const combinedPay = ((ot2Minutes + ndMinutes) / 60) * base * 1.35;

  const totalPay = regularPay + otPay + ot2Pay + ndPay + combinedPay;
  return { totalMinutes, otMinutes, ot2Minutes, ndMinutes, totalPay };
}
