const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Returns the exact expiry boundary used by the server-backed campaign selector.
 * Date-only campaign end dates remain inclusive through that calendar date;
 * timestamp values retain their exact instant and are never extended.
 */
export function promotionEndTimestamp(endDate: string | null | undefined): number | null {
  if (typeof endDate !== "string" || !endDate.trim()) return null;
  const value = endDate.trim();
  const dateOnly = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(value);

  if (dateOnly) {
    const year = Number(dateOnly[1]);
    const month = Number(dateOnly[2]);
    const day = Number(dateOnly[3]);
    const startOfDate = Date.UTC(year, month - 1, day);
    const parsedDate = new Date(startOfDate);
    const isValidCalendarDate =
      parsedDate.getUTCFullYear() === year &&
      parsedDate.getUTCMonth() === month - 1 &&
      parsedDate.getUTCDate() === day;

    if (!Number.isFinite(startOfDate) || !isValidCalendarDate) return null;
    return startOfDate + DAY_MS;
  }

  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? timestamp : null;
}

export function formatPromotionCountdown(remainingMs: number): string {
  if (!Number.isFinite(remainingMs) || remainingMs <= 0) return "انتهى";

  const totalSeconds = Math.floor(remainingMs / 1000);
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3_600);
  const minutes = Math.floor((totalSeconds % 3_600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value: number) => String(value).padStart(2, "0");

  if (days > 0) return `${days}ي ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}
