import {
  groupInstancesByPayment,
} from "app/features/upcomingPayments/modules/groupInstancesByPayment";
import { makeUpcomingMonthRow } from "tests/shared/fixtures";

const row = (id: number, upcomingPaymentId: number, day: string) =>
  makeUpcomingMonthRow({ id, upcomingPaymentId, dueDate: `2026-${day}T12:00:00+01:00` });

describe("groupInstancesByPayment", () => {
  it("keeps the earliest instance of each payment with its count", () => {
    const grouped = groupInstancesByPayment([
      row(1, 1, "12-03"),
      row(2, 1, "12-10"),
      row(3, 1, "12-17"),
      row(4, 2, "12-20"),
    ]);
    expect(grouped.map(({ id, instanceCount }) => ({ id, instanceCount }))).toEqual([
      { id: 1, instanceCount: 3 },
      { id: 4, instanceCount: 1 },
    ]);
  });

  it("finds the earliest instance when rows are not sorted", () => {
    const grouped = groupInstancesByPayment([
      row(3, 1, "12-17"),
      row(1, 1, "12-03"),
      row(2, 1, "12-10"),
    ]);
    expect(grouped).toMatchObject([{ id: 1, instanceCount: 3 }]);
  });

  it("orders payments by their earliest due date", () => {
    const grouped = groupInstancesByPayment([
      row(1, 1, "12-20"),
      row(2, 2, "12-05"),
      row(3, 1, "12-01"),
      row(4, 3, "12-10"),
    ]);
    expect(grouped.map((g) => g.upcomingPaymentId)).toEqual([1, 2, 3]);
  });

  it("returns nothing for no rows", () => {
    expect(groupInstancesByPayment([])).toEqual([]);
  });
});
