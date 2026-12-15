import { getMonthAndYear, parseMonth, shiftMonth } from "modules/timeAndDate";

// "2026-03" parsed by new Date() is UTC midnight, which is still February west of UTC
describe("months in any time zone", () => {
  it("parses a month as the local first day", () => {
    const march = parseMonth("2026-03");

    expect([march.getFullYear(), march.getMonth(), march.getDate()]).toEqual([2026, 2, 1]);
  });

  it("shifts a month forward and back", () => {
    expect(shiftMonth("2026-03", 1)).toBe("2026-04");
    expect(shiftMonth("2026-03", -1)).toBe("2026-02");
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
  });

  it("names the month", () => {
    expect(getMonthAndYear("2026-03")).toBe("March 2026");
  });
});
