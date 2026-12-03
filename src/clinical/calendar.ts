/**
 * Local calendar-date helpers. Date-only clinical values must not be derived
 * from UTC ISO strings, which can shift the displayed day around midnight.
 */
export function formatLocalCalendarDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addCalendarDays(dateString: string, days: number): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    throw new Error('Calendar date must use YYYY-MM-DD format.');
  }
  if (!Number.isSafeInteger(days) || Math.abs(days) > 36500) {
    throw new Error('Calendar day offset must be a safe integer within ±36500 days.');
  }
  const [year, month, day] = dateString.split('-').map(Number);
  if (year < 1900 || year > 2100) throw new Error('Calendar date is outside the supported range.');
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    throw new Error('Calendar date is not valid.');
  }
  const result = new Date(Date.UTC(year, month - 1, day + days));
  return `${result.getUTCFullYear()}-${String(result.getUTCMonth() + 1).padStart(2, '0')}-${String(result.getUTCDate()).padStart(2, '0')}`;
}
