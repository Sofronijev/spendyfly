import { isInstanceMissed } from "./upcomingPaymentStatus";

type InstanceRow = { id: number; status: string; dueDate: string };

// Next due is the earliest unpaid instance, missed or not, so "Pay" never skips a missed one.
// Later instances not yet due are upcoming; everything else is history.
// An archived payment shows no next due, so its missed instances all stay in history.
export const splitDetailInstances = <T extends InstanceRow>(
  instances: T[],
  { isArchived = false }: { isArchived?: boolean } = {},
) => {
  const pending = instances
    .filter((row) => row.status === "pending")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const next = isArchived ? undefined : pending[0];
  const upcoming = isArchived
    ? []
    : pending.filter((row) => row !== next && !isInstanceMissed(row));
  const history = instances.filter(
    (row) => row !== next && (row.status !== "pending" || isInstanceMissed(row)),
  );
  return { next, upcoming, history };
};
