export const TR_MONTHS = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

export const TR_WEEKDAYS_SHORT = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatLongDateTr(key: string): string {
  const d = parseDateKey(key);
  return `${d.getDate()} ${TR_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function getShortWeekdayTr(key: string): string {
  const d = parseDateKey(key);
  const jsDay = d.getDay(); // 0=Sun
  const idx = jsDay === 0 ? 6 : jsDay - 1;
  return TR_WEEKDAYS_SHORT[idx];
}

export function getWeekDatesAround(centerKey: string): string[] {
  const center = parseDateKey(centerKey);
  const res: string[] = [];
  for (let offset = -3; offset <= 3; offset++) {
    const dt = new Date(center);
    dt.setDate(center.getDate() + offset);
    res.push(toDateKey(dt));
  }
  return res;
}

export function getAllDatesOfYear(year: number): string[] {
  const dates: string[] = [];
  const d = new Date(year, 0, 1);
  while (d.getFullYear() === year) {
    dates.push(toDateKey(d));
    d.setDate(d.getDate() + 1);
  }
  return dates;
}

export function getMonthCalendarCells(year: number, monthIndex: number): (string | null)[] {
  const first = new Date(year, monthIndex, 1);
  const jsDay = first.getDay();
  const leadingEmpty = jsDay === 0 ? 6 : jsDay - 1; // Monday first
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells: (string | null)[] = [];
  for (let i = 0; i < leadingEmpty; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(toDateKey(new Date(year, monthIndex, day)));
  }
  return cells;
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function computeStreak(dateKeys: string[], todayKey: string): number {
  const set = new Set(dateKeys);
  let cursor = parseDateKey(todayKey);
  if (!set.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!set.has(toDateKey(cursor))) return 0;
  }
  let streak = 0;
  while (set.has(toDateKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export interface RelationshipStats {
  daysTogether: number;
  monthsTogether: number;
  extraDays: number;
  daysUntilNextMonthiversary: number;
  daysUntilNextAnniversary: number;
  formattedStartShort: string;
}

export function getRelationshipStats(
  startDateKey = '2026-11-11',
  todayKey = getTodayKey()
): RelationshipStats {
  const start = parseDateKey(startDateKey);
  const today = parseDateKey(todayKey);
  const msPerDay = 86400000;
  const diffDays = Math.floor((today.getTime() - start.getTime()) / msPerDay);
  const daysTogether = Math.max(1, diffDays + 1);

  // Full calendar months + extra days
  let months =
    (today.getFullYear() - start.getFullYear()) * 12 +
    (today.getMonth() - start.getMonth());
  let anchor = new Date(start.getFullYear(), start.getMonth() + months, start.getDate());
  if (anchor > today) {
    months = Math.max(0, months - 1);
    anchor = new Date(start.getFullYear(), start.getMonth() + months, start.getDate());
  }
  const extraDays = Math.max(0, Math.floor((today.getTime() - anchor.getTime()) / msPerDay));

  // Next monthiversary (same day of month)
  let nextMonthiv = new Date(today.getFullYear(), today.getMonth(), start.getDate());
  if (nextMonthiv <= today) {
    nextMonthiv = new Date(today.getFullYear(), today.getMonth() + 1, start.getDate());
  }
  const daysUntilNextMonthiversary = Math.ceil(
    (nextMonthiv.getTime() - today.getTime()) / msPerDay
  );

  // Next anniversary
  let nextAnniv = new Date(today.getFullYear(), start.getMonth(), start.getDate());
  if (nextAnniv <= today) {
    nextAnniv = new Date(today.getFullYear() + 1, start.getMonth(), start.getDate());
  }
  const daysUntilNextAnniversary = Math.ceil(
    (nextAnniv.getTime() - today.getTime()) / msPerDay
  );

  const formattedStartShort = `${String(start.getDate()).padStart(2, '0')}.${String(
    start.getMonth() + 1
  ).padStart(2, '0')}.${start.getFullYear()}`;

  return {
    daysTogether,
    monthsTogether: months,
    extraDays,
    daysUntilNextMonthiversary,
    daysUntilNextAnniversary,
    formattedStartShort,
  };
}

