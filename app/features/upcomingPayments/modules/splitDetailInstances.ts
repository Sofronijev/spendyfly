import { isInstanceMissed } from "./upcomingPaymentStatus";

type InstanceRow = { id: number; status: string; dueDate: string };

// Next due is the earliest unpaid instance, missed or not, so "Pay" never skips a missed one.
// Later instances not yet due are upcoming; everything else is history.
export const splitDetailInstances = <T extends InstanceRow>(instances: T[]) => {
  const pending = instances
    .filter((row) => row.status === "pending")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const [next] = pending;
  const upcoming = pending.filter((row) => row !== next && !isInstanceMissed(row));
  const history = instances.filter(
    (row) => row !== next && (row.status !== "pending" || isInstanceMissed(row)),
  );
  return { next, upcoming, history };
};
