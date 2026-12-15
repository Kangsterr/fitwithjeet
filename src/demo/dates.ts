// Dates in the demo are calendar days in India Standard Time (UTC+5:30),
// stored as YYYY-MM-DD strings so they never shift with the device time zone.

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export function todayIST(now = Date.now()) {
  return new Date(now + IST_OFFSET_MS).toISOString().slice(0, 10);
}

export function addDays(day: string, n: number) {
  const t = Date.parse(`${day}T00:00:00Z`) + n * DAY_MS;
  return new Date(t).toISOString().slice(0, 10);
}

export function daysBetween(a: string, b: string) {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / DAY_MS);
}

// 0 = Monday ... 6 = Sunday
export function weekdayIndex(day: string) {
  return (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;
}

export function startOfWeek(day: string) {
  return addDays(day, -weekdayIndex(day));
}

export function weekDays(day: string) {
  const start = startOfWeek(day);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function lastNDays(n: number, end = todayIST()) {
  return Array.from({ length: n }, (_, i) => addDays(end, i - n + 1));
}

const weekdayShort = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function shortWeekday(day: string) {
  return weekdayShort[weekdayIndex(day)];
}

export function dayOfMonth(day: string) {
  return Number(day.slice(8, 10));
}

export function formatDay(day: string) {
  const today = todayIST();
  if (day === today) return 'Today';
  if (day === addDays(today, -1)) return 'Yesterday';
  return `${shortWeekday(day)}, ${dayOfMonth(day)} ${months[Number(day.slice(5, 7)) - 1]}`;
}

export function formatRange(start: string, end: string) {
  const m1 = months[Number(start.slice(5, 7)) - 1];
  const m2 = months[Number(end.slice(5, 7)) - 1];
  return m1 === m2
    ? `${dayOfMonth(start)}–${dayOfMonth(end)} ${m1}`
    : `${dayOfMonth(start)} ${m1} – ${dayOfMonth(end)} ${m2}`;
}

// A timestamp (ms) shown as IST clock time, e.g. "7:42 pm".
export function formatTimeIST(ms: number) {
  const d = new Date(ms + IST_OFFSET_MS);
  const h = d.getUTCHours();
  const m = d.getUTCMinutes();
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}

export function formatAgo(ms: number, now = Date.now()) {
  const mins = Math.round((now - ms) / 60000);
  if (mins < 60) return `${Math.max(mins, 1)} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} h ago`;
  const days = Math.round(hrs / 24);
  return days === 1 ? 'yesterday' : `${days} days ago`;
}

// IST timestamp for a given day at hh:mm.
export function atIST(day: string, hours: number, minutes = 0) {
  return Date.parse(`${day}T00:00:00Z`) - IST_OFFSET_MS + (hours * 60 + minutes) * 60000;
}
