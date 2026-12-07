import {
  formatDecimalDigits,
  formatLabelNumber,
  getRoundedLowerBound,
  getRoundedUpperBound,
  isNumber,
  roundDecimals,
} from "modules/numbers";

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

describe("getRoundedLowerBound", () => {
  it("rounds down to a step one order of magnitude below the number", () => {
    expect(getRoundedLowerBound(0)).toBe(0);
    expect(getRoundedLowerBound(3.8)).toBe(3);
    expect(getRoundedLowerBound(15.8)).toBe(15);
    expect(getRoundedLowerBound(159)).toBe(150);
    expect(getRoundedLowerBound(1299)).toBe(1200);
    expect(getRoundedLowerBound(1000)).toBe(1000);
  });

  it("never goes above the number", () => {
    for (const value of [0.5, 9.99, 10, 99.99, 101, 999.5, 1234.5, 98765]) {
      expect(getRoundedLowerBound(value)).toBeLessThanOrEqual(value);
    }
  });
});

describe("formatDecimalDigits", () => {
  it("adds thousands separators and two decimals", () => {
    expect(formatDecimalDigits(1234567.891, ".", ",")).toBe("1.234.567,89");
    expect(formatDecimalDigits(1234.5, ",", ".")).toBe("1,234.50");
    expect(formatDecimalDigits(999, ".", ",")).toBe("999,00");
    expect(formatDecimalDigits(0, ".", ",")).toBe("0,00");
  });

  it("keeps the minus sign in front of the separators", () => {
    expect(formatDecimalDigits(-1234.5, ".", ",")).toBe("-1.234,50");
    expect(formatDecimalDigits(-123, ".", ",")).toBe("-123,00");
  });

  it("does not show a minus for amounts that round to zero", () => {
    expect(formatDecimalDigits(-0.004, ".", ",")).toBe("0,00");
  });

  it("hides float noise from sums", () => {
    expect(formatDecimalDigits(0.1 + 0.2, ".", ",")).toBe("0,30");
    expect(formatDecimalDigits(-(0.1 + 0.2), ".", ",")).toBe("-0,30");
  });
});

describe("formatLabelNumber", () => {
  describe("regressions", () => {
    it("moves to the next unit when rounding reaches it", () => {
      expect(formatLabelNumber("999999")).toBe("1m");
      expect(formatLabelNumber("-999999")).toBe("-1m");
      expect(formatLabelNumber("999.999")).toBe("1k");
    });
  });

  it("stays in the same unit when rounding does not reach the next one", () => {
    expect(formatLabelNumber("999.99")).toBe("999,99");
    expect(formatLabelNumber("999994")).toBe("999,99k");
  });

  it("shortens thousands and millions and drops trailing zeros", () => {
    expect(formatLabelNumber("1000")).toBe("1k");
    expect(formatLabelNumber("1200")).toBe("1,2k");
    expect(formatLabelNumber("1250")).toBe("1,25k");
    expect(formatLabelNumber("2500000")).toBe("2,5m");
    expect(formatLabelNumber("3000000")).toBe("3m");
  });

  it("keeps two decimals below a thousand", () => {
    expect(formatLabelNumber("0")).toBe("0");
    expect(formatLabelNumber("12.5")).toBe("12,50");
    expect(formatLabelNumber("999")).toBe("999,00");
  });

  it("keeps the minus sign and uses the given decimal separator", () => {
    expect(formatLabelNumber("-1500")).toBe("-1,5k");
    expect(formatLabelNumber("-7")).toBe("-7,00");
    expect(formatLabelNumber("1500", ".")).toBe("1.5k");
  });
});

describe("roundDecimals", () => {
  it("rounds to two decimals by default", () => {
    expect(roundDecimals(0.1 + 0.2)).toBe(0.3);
    // Callers color balances red with `< 0`, so a tiny negative must not count.
    expect(roundDecimals(-0.004) < 0).toBe(false);
    expect(roundDecimals(12.3456, 1)).toBe(12.3);
  });
});

describe("isNumber", () => {
  it("accepts digits only", () => {
    expect(isNumber("0123")).toBe(true);
    expect(isNumber("")).toBe(false);
    expect(isNumber("12a")).toBe(false);
    expect(isNumber("1.2")).toBe(false);
    expect(isNumber("-1")).toBe(false);
    expect(isNumber(" 12")).toBe(false);
  });
});
