jest.mock("expo-localization", () => ({ getLocales: jest.fn() }));

const loadWithDeviceLanguage = (deviceLanguage: string) => {
  const [languageCode, languageScriptCode = null] = deviceLanguage.split("-");
  let dates: typeof import("modules/timeAndDate") | undefined;
  jest.isolateModules(() => {
    const localization = jest.requireMock<{ getLocales: jest.Mock<unknown, []> }>(
      "expo-localization",
    );
    localization.getLocales.mockReturnValue([{ languageCode, languageScriptCode }]);
    dates = jest.requireActual<typeof import("modules/timeAndDate")>("modules/timeAndDate");
  });
  if (!dates) throw new Error("timeAndDate was not loaded");
  return dates;
};

describe("dates in the app language", () => {
  it.each([
    ["en", "August 2026", "05 Aug"],
    ["sr", "Август 2026", "05 авг"],
    ["sr-Latn", "Avgust 2026", "05 avg"],
    ["de", "August 2026", "05 Aug."],
    ["es", "Agosto 2026", "05 ago"],
    ["fr", "Août 2026", "05 août"],
    ["it", "Agosto 2026", "05 ago"],
    ["pt", "Agosto 2026", "05 ago"],
    ["ru", "Август 2026", "05 авг."],
    ["uk", "Серпень 2026", "05 серп."],
    ["ja", "August 2026", "05 Aug"],
  ])("uses the right month names when the phone is in %s", (language, month, day) => {
    const { getMonthAndYear, getFormattedDate, dayAndMonthFormat } =
      loadWithDeviceLanguage(language);

    expect(getMonthAndYear("2026-08")).toBe(month);
    expect(getFormattedDate(new Date(2026, 7, 5), dayAndMonthFormat)).toBe(day);
  });

  it("keeps stored dates the same in Serbian", () => {
    const { getFormattedDate } = loadWithDeviceLanguage("sr");

    expect(getFormattedDate(new Date(2026, 7, 5))).toBe("2026-08-05");
  });
});
