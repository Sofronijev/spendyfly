import { pickLinkableInstances } from "app/features/upcomingPayments/modules/pickLinkableInstances";
import { makeLinkableInstanceRow } from "tests/shared/fixtures";

const today = "2026-12-17T00:00:00+01:00";

const row = (instanceId: number, upcomingPaymentId: number, day: string) =>
  makeLinkableInstanceRow({
    instanceId,
    upcomingPaymentId,
    dueDate: `2026-${day}T12:00:00+01:00`,
  });

const idsOf = (rows: { instanceId: number }[]) => rows.map((r) => r.instanceId);

describe("pickLinkableInstances", () => {
  it("keeps missed instances and the next one per payment", () => {
    const rows = [
      row(1, 1, "12-10"),
      row(2, 1, "12-16"),
      row(3, 1, "12-17"),
      row(4, 1, "12-18"),
      row(5, 2, "12-24"),
      row(6, 2, "12-31"),
    ];
    expect(idsOf(pickLinkableInstances(rows, today))).toEqual([1, 2, 3, 5]);
  });

  it("finds the next instance when rows are not sorted", () => {
    const rows = [row(1, 1, "12-31"), row(2, 1, "12-20"), row(3, 1, "12-24")];
    expect(idsOf(pickLinkableInstances(rows, today))).toEqual([2]);
  });

  it("keeps the linked instance even when it is further ahead", () => {
    const rows = [row(1, 1, "12-20"), row(2, 1, "12-27"), row(3, 1, "12-31")];
    expect(idsOf(pickLinkableInstances(rows, today, 3))).toEqual([1, 3]);
  });

  it("keeps only missed instances when a payment has nothing ahead", () => {
    const rows = [row(1, 1, "12-01"), row(2, 1, "12-08")];
    expect(idsOf(pickLinkableInstances(rows, today))).toEqual([1, 2]);
  });
});
