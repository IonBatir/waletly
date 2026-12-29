// <input type="date"> works with "YYYY-MM-DD" in the user's own time zone.
// Date.toISOString() and new Date("YYYY-MM-DD") both use UTC, which is a
// different day for part of every day, so they are avoided here.

export function toDateInputValue(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function startOfDay(value: string): number {
  return new Date(`${value}T00:00:00`).getTime();
}

export function endOfDay(value: string): number {
  return new Date(`${value}T23:59:59.999`).getTime();
}
