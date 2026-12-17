type LinkableRow = { instanceId: number; upcomingPaymentId: number; dueDate: string };

// Per payment: every missed instance plus the next one, so a daily payment doesn't list two months.
export const pickLinkableInstances = <T extends LinkableRow>(
  rows: T[],
  todayIso: string,
  includeInstanceId?: number | null,
) => {
  const nextDueByPayment = new Map<number, string>();
  for (const row of rows) {
    if (row.dueDate < todayIso) continue;
    const current = nextDueByPayment.get(row.upcomingPaymentId);
    if (current === undefined || row.dueDate < current) {
      nextDueByPayment.set(row.upcomingPaymentId, row.dueDate);
    }
  }
  return rows.filter(
    (row) =>
      row.instanceId === includeInstanceId ||
      row.dueDate < todayIso ||
      row.dueDate === nextDueByPayment.get(row.upcomingPaymentId),
  );
};
