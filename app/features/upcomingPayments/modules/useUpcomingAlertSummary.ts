import { useGetThisMonthInstances } from "app/queries/upcomingPayments";
import { isInstanceDueToday, isInstanceMissed } from "./upcomingPaymentStatus";

export const useUpcomingAlertSummary = () => {
  const { data: instances } = useGetThisMonthInstances();

  let missed = 0;
  let dueToday = 0;
  let dueTodayName: string | null = null;
  for (const row of instances) {
    // A payment that needs review is shown on the Upcoming tab, not alerted about
    if (row.staleSince != null) continue;
    if (isInstanceMissed(row)) {
      missed++;
      continue;
    }
    if (isInstanceDueToday(row)) {
      dueToday++;
      dueTodayName = row.name;
    }
  }
  return {
    missed,
    dueToday,
    singleName: dueToday === 1 ? dueTodayName : null,
  };
};
