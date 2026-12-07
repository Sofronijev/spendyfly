import {
  getHistoryChartData,
  getMixedGridLines,
  getTotalChange,
} from "app/features/balance/modules/historyChart";

const toData = (values: number[]) =>
  values.map((originalValue) => ({
    originalValue,
    date: "",
    label: undefined,
    labelTextStyle: { color: "", width: 0 },
  }));

const expectValidChart = (values: number[]) => {
  const result = getHistoryChartData(toData(values), ",");

  expect(Number.isFinite(result.maxValue)).toBe(true);
  expect(result.maxValue).toBeGreaterThan(0);
  expect(result.yAxisLabelTexts).toHaveLength(result.sections + 1);
  result.offsetData.forEach((point) => {
    expect(Number.isFinite(point.value)).toBe(true);
    expect(point.value).toBeGreaterThanOrEqual(0);
    expect(point.value).toBeLessThanOrEqual(result.maxValue + 1e-9);
  });

  return result;
};

describe("getHistoryChartData", () => {
  describe("regressions", () => {
    it("mixed values with a large negative drop do not produce Infinity", () => {
      expectValidChart([6, 6, 6, 6, 6, 6, -9994]);
    });

    it("flat line on a round value does not produce a zero range", () => {
      const result = expectValidChart([6, 6, 6]);
      expect(result.yAxisLabelTexts[0]).toBe("0");
    });
  });

  it("positive values start at the rounded minimum", () => {
    const result = expectValidChart([120, 340, 510]);
    expect(result.sections).toBe(5);
    expect(result.zeroRuleIndex).toBeNull();
    expect(result.yAxisLabelTexts[0]).toBe("120,00");
    expect(result.yAxisLabelTexts[5]).toBe("510,00");
  });

  it("small positive values use at least 5 as the top", () => {
    const result = expectValidChart([1, 2]);
    expect(result.yAxisLabelTexts[5]).toBe("5,00");
  });

  it("negative values put zero on the top line", () => {
    const result = expectValidChart([-100, -250]);
    expect(result.sections).toBe(5);
    expect(result.zeroRuleIndex).toBe(4);
    expect(result.yAxisLabelTexts[5]).toBe("0");
  });

  it("mixed values use 6 sections and include a zero label", () => {
    const result = expectValidChart([-300, 100, 900]);
    expect(result.sections).toBe(6);
    expect(result.yAxisLabelTexts).toContain("0");
    expect(result.zeroRuleIndex).toBe(result.yAxisLabelTexts.indexOf("0") - 1);
  });

  it("all zeros render a valid chart", () => {
    expectValidChart([0, 0, 0]);
  });

  it("empty data renders blank labels", () => {
    const result = getHistoryChartData([], ",");
    expect(result.offsetData).toEqual([]);
    expect(result.yAxisLabelTexts.every((label) => label === " ")).toBe(true);
  });

  it("uses the given decimal separator", () => {
    const result = getHistoryChartData(toData([1.5, 3.25]), ".");
    expect(result.yAxisLabelTexts[0]).toBe("1.00");
  });

  it("every combination of edge values produces a valid chart", () => {
    // Zero, round numbers, magnitude boundaries and the values from the original bug.
    const edgeValues = [
      -1_000_000, -10_000, -9994, -1234.5, -100, -99.99, -10, -5, -0.5, 0, 0.01, 1, 4.99, 5, 6,
      10, 99.99, 100, 1234, 9994, 10_000, 1_000_000,
    ];

    // The axis depends only on min and max, so pairs cover every case.
    for (const a of edgeValues) {
      for (const b of edgeValues) {
        try {
          expectValidChart([a, b]);
        } catch (error) {
          throw new Error(`Failed for [${a}, ${b}]\n${error}`);
        }
      }
    }
  });
});

describe("getMixedGridLines", () => {
  it("keeps at least one section on each side of zero", () => {
    const { minValue, maxValue, step } = getMixedGridLines(-10000, 6, 6);
    expect(Number.isFinite(step)).toBe(true);
    expect(minValue).toBeLessThanOrEqual(-10000);
    expect(maxValue).toBeGreaterThanOrEqual(6);
  });

  it("splits sections proportionally", () => {
    expect(getMixedGridLines(-100, 200, 6)).toEqual({ minValue: -100, maxValue: 200, step: 50 });
  });
});

describe("getTotalChange", () => {
  it("calculates amount and percent", () => {
    expect(getTotalChange(toData([200, 150, 300]))).toEqual({ changeAmount: 100, changePercent: 50 });
  });

  it("returns a negative percent for a drop", () => {
    expect(getTotalChange(toData([200, 100]))).toEqual({ changeAmount: -100, changePercent: -50 });
  });

  it("returns null percent when starting from zero", () => {
    expect(getTotalChange(toData([0, 100]))).toEqual({ changeAmount: 100, changePercent: null });
  });

  it("returns zero change for all zeros and for empty data", () => {
    expect(getTotalChange(toData([0, 0]))).toEqual({ changeAmount: 0, changePercent: 0 });
    expect(getTotalChange([])).toEqual({ changeAmount: 0, changePercent: 0 });
  });
});
