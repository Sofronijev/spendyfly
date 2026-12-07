import { displayCurrency, sameCurrency } from "modules/currency";

describe("sameCurrency", () => {
  it("compares currency codes", () => {
    expect(sameCurrency("EUR", "EUR")).toBe(true);
    expect(sameCurrency("EUR", "RSD")).toBe(false);
  });

  it("treats empty, null and missing as the same 'no currency'", () => {
    expect(sameCurrency("", null)).toBe(true);
    expect(sameCurrency(undefined, null)).toBe(true);
    expect(sameCurrency("", "EUR")).toBe(false);
  });
});

describe("displayCurrency", () => {
  it("prefers the symbol, then the code, then nothing", () => {
    expect(displayCurrency({ currencySymbol: "€", currencyCode: "EUR" })).toBe("€");
    expect(displayCurrency({ currencySymbol: "", currencyCode: "EUR" })).toBe("EUR");
    expect(displayCurrency({ currencySymbol: null, currencyCode: null })).toBe("");
    expect(displayCurrency(null)).toBe("");
  });
});
