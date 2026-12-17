import { groupInstancesByPayment } from "./groupInstancesByPayment";

type LinkableRow = { instanceId: number; upcomingPaymentId: number; dueDate: string };

// Per payment: every missed instance plus the next one, so a daily payment doesn't list two months.
export const pickLinkableInstances = <T extends LinkableRow>(
  rows: T[],
  todayIso: string,
  includeInstanceId?: number | null,
) => {
  const nextIds = new Set(
    groupInstancesByPayment(rows.filter((row) => row.dueDate >= todayIso)).map(
      (row) => row.instanceId,
    ),
  );
  return rows.filter(
    (row) =>
      row.instanceId === includeInstanceId || row.dueDate < todayIso || nextIds.has(row.instanceId),
  );
};
