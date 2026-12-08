export interface AdminAuditLogDateBounds {
  fromInclusive: string | null;
  toExclusive: string | null;
}

/**
 * Convert user-selected calendar dates into local-midnight ISO bounds.
 * The end bound is exclusive so the entire selected "to" day is included,
 * including records with millisecond precision.
 */
export function buildAdminAuditLogDateBounds(
  fromDate: string,
  toDate: string,
): AdminAuditLogDateBounds {
  const parseLocalDate = (value: string, label: string): Date | null => {
    if (!value) return null;
    const match = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(value);
    if (!match) throw new RangeError(label + " غير صالح.");

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const result = new Date(year, month - 1, day, 0, 0, 0, 0);
    if (result.getFullYear() !== year || result.getMonth() !== month - 1 || result.getDate() !== day) {
      throw new RangeError(label + " غير صالح.");
    }
    return result;
  };

  const from = parseLocalDate(fromDate, "تاريخ البداية");
  const to = parseLocalDate(toDate, "تاريخ النهاية");
  if (from && to && from.getTime() > to.getTime()) {
    throw new RangeError("تاريخ البداية لا يمكن أن يأتي بعد تاريخ النهاية.");
  }

  const toExclusive = to ? new Date(to.getTime()) : null;
  toExclusive?.setDate(toExclusive.getDate() + 1);

  return {
    fromInclusive: from?.toISOString() ?? null,
    toExclusive: toExclusive?.toISOString() ?? null,
  };
}
