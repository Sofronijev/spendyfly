import { isInstanceMissed } from "./upcomingPaymentStatus";

type InstanceRow = { id: number; status: string; dueDate: string };

// Next due is the earliest unpaid instance, missed or not, so "Pay" never skips a missed one.
export const splitDetailInstances = <T extends InstanceRow>(instances: T[]) => {
  const next = instances
    .filter((row) => row.status === "pending")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
  const history = instances.filter(
    (row) => row.id !== next?.id && (row.status !== "pending" || isInstanceMissed(row)),
  );
  return { next, history };
};
