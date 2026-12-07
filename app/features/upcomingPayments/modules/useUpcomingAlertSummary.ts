import { useMemo } from "react";
import { useGetUpcomingInstancesForSection } from "app/queries/upcomingPayments";
import { getTodayIsoThreshold, isInstanceMissed } from "./upcomingPaymentStatus";

export const useUpcomingAlertSummary = () => {
  const { data: instances } = useGetUpcomingInstancesForSection();

  return useMemo(() => {
    const todayIso = getTodayIsoThreshold();
    let missed = 0;
    let dueToday = 0;
    let dueTodayName: string | null = null;
    for (const row of instances) {
      if (isInstanceMissed(row)) {
        missed++;
        continue;
      }
      if (row.dueDate === todayIso) {
        dueToday++;
        dueTodayName = row.name;
      }
    }
    return {
      missed,
      dueToday,
      singleName: dueToday === 1 ? dueTodayName : null,
    };
  }, [instances]);
};
