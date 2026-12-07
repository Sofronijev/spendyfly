import { getRoundedUpperBound } from "modules/numbers";

describe("getRoundedUpperBound", () => {
  it("rounds numbers below 10 up to the next integer", () => {
    expect(getRoundedUpperBound(3.2)).toBe(4);
    expect(getRoundedUpperBound(9)).toBe(9);
  });

  it("rounds up to a step one order of magnitude below the number", () => {
    expect(getRoundedUpperBound(15.2)).toBe(16);
    expect(getRoundedUpperBound(150.5)).toBe(160);
    expect(getRoundedUpperBound(1234)).toBe(1300);
    expect(getRoundedUpperBound(12345)).toBe(13000);
  });

  it("keeps already round numbers unchanged", () => {
    expect(getRoundedUpperBound(100)).toBe(100);
    expect(getRoundedUpperBound(1000)).toBe(1000);
  });

  it("returns 0 for 0", () => {
    expect(getRoundedUpperBound(0)).toBe(0);
  });

  it("rounds negative numbers away from zero", () => {
    expect(getRoundedUpperBound(-3.2)).toBe(-4);
    expect(getRoundedUpperBound(-1234)).toBe(-1300);
  });
});
