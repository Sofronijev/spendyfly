type GroupableRow = { upcomingPaymentId: number; dueDate: string };

export type GroupedInstance<T> = T & { instanceCount: number };

// One row per payment: its earliest instance, plus how many instances it has in `rows`.
export const groupInstancesByPayment = <T extends GroupableRow>(
  rows: T[],
): GroupedInstance<T>[] => {
  const groups = new Map<number, GroupedInstance<T>>();
  for (const row of rows) {
    const group = groups.get(row.upcomingPaymentId);
    if (!group) {
      groups.set(row.upcomingPaymentId, { ...row, instanceCount: 1 });
      continue;
    }
    const earliest = row.dueDate < group.dueDate ? row : group;
    groups.set(row.upcomingPaymentId, { ...earliest, instanceCount: group.instanceCount + 1 });
  }
  return Array.from(groups.values()).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
};
