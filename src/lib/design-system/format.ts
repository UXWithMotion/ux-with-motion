/** Deterministic formatting: no Intl, so the server and the browser always agree. */

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

export const shortMonth = (month: number) => MONTHS[month].slice(0, 3);

/** 182340.55 -> "1,82,340.55" (Indian digit grouping). */
export function groupIndian(value: number, decimals = 0): string {
  const [whole, fraction] = Math.abs(value).toFixed(decimals).split(".");
  const head = whole.slice(0, -3);
  const grouped = head ? `${head.replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${whole.slice(-3)}` : whole;
  return fraction ? `${grouped}.${fraction}` : grouped;
}

/** 1234567 -> "1,234,567". */
export function groupWestern(value: number, decimals = 0): string {
  const [whole, fraction] = Math.abs(value).toFixed(decimals).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return fraction ? `${grouped}.${fraction}` : grouped;
}

export const inr = (value: number, decimals = 0) => `${value < 0 ? "−" : ""}₹${groupIndian(value, decimals)}`;

/** Calendar days are plain numbers so they never shift with the time zone. */
export type Day = { year: number; month: number; date: number };

export const toKey = ({ year, month, date }: Day) => year * 10000 + month * 100 + date;
export const isSameDay = (a: Day | null, b: Day | null) => Boolean(a && b && toKey(a) === toKey(b));

export function addDays(day: Day, amount: number): Day {
  const next = new Date(Date.UTC(day.year, day.month, day.date + amount));
  return { year: next.getUTCFullYear(), month: next.getUTCMonth(), date: next.getUTCDate() };
}

export const addMonths = (day: Day, amount: number): Day => {
  const first = new Date(Date.UTC(day.year, day.month + amount, 1));
  const year = first.getUTCFullYear();
  const month = first.getUTCMonth();
  const lastDate = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return { year, month, date: Math.min(day.date, lastDate) };
};

/** 0 = Monday. */
export const weekday = (day: Day) => (new Date(Date.UTC(day.year, day.month, day.date)).getUTCDay() + 6) % 7;

export const formatDay = (day: Day) => `${day.date} ${shortMonth(day.month)} ${day.year}`;

export function getToday(): Day {
  const now = new Date();
  return { year: now.getUTCFullYear(), month: now.getUTCMonth(), date: now.getUTCDate() };
}
