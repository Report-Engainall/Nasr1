export type AdminAuditLogTimestampRow = Readonly<{
  created_at: string;
}>;

function localDayStart(value: string): number | null | undefined {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return undefined;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return undefined;
  }

  return date.getTime();
}

/**
 * Filters only the rows supplied by the caller. Date values are interpreted as
 * local calendar days; the end date is inclusive, including across DST changes.
 */
export function filterAdminAuditLogByLocalDateRange<T extends AdminAuditLogTimestampRow>(
  rows: readonly T[],
  fromDate: string,
  toDate: string,
): T[] {
  if (!fromDate && !toDate) return [...rows];

  const start = localDayStart(fromDate);
  const endStart = localDayStart(toDate);

  if (start === undefined || endStart === undefined) return [];
  if (start !== null && endStart !== null && start > endStart) return [];

  let endExclusive: number | null = null;
  if (endStart !== null) {
    const end = new Date(endStart);
    end.setDate(end.getDate() + 1);
    endExclusive = end.getTime();
  }

  return rows.filter((row) => {
    const timestamp = Date.parse(row.created_at);
    if (!Number.isFinite(timestamp)) return false;
    if (start !== null && timestamp < start) return false;
    if (endExclusive !== null && timestamp >= endExclusive) return false;
    return true;
  });
}

export type AdminAuditLogLocalDateRangeBounds = Readonly<{
  fromInclusive: string | null;
  toExclusive: string | null;
}>;

/**
 * Resolves local calendar dates to ISO instants for a tenant-scoped server query.
 * The end date is inclusive; its exclusive bound is the next local calendar day.
 * Returns null for malformed, impossible or reversed ranges.
 */
export function resolveAdminAuditLogLocalDateRangeBounds(
  fromDate: string,
  toDate: string,
): AdminAuditLogLocalDateRangeBounds | null {
  const start = localDayStart(fromDate);
  const endStart = localDayStart(toDate);

  if (start === undefined || endStart === undefined) return null;
  if (start !== null && endStart !== null && start > endStart) return null;

  let toExclusive: string | null = null;
  if (endStart !== null) {
    const end = new Date(endStart);
    end.setDate(end.getDate() + 1);
    toExclusive = end.toISOString();
  }

  return {
    fromInclusive: start === null ? null : new Date(start).toISOString(),
    toExclusive,
  };
}
