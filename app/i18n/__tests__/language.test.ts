jest.mock("expo-localization", () => ({ getLocales: jest.fn() }));
jest.mock("modules/localStorage", () => ({
  getFromLocalStorage: jest.fn(),
  storeToLocalStorage: jest.fn(),
}));

const startWith = (saved: string | null, deviceLanguage: string) => {
  const [languageCode, languageScriptCode = null] = deviceLanguage.split("-");
  let activeLanguage: string | undefined;
  jest.isolateModules(() => {
    jest
      .requireMock<{ getLocales: jest.Mock<unknown, []> }>("expo-localization")
      .getLocales.mockReturnValue([{ languageCode, languageScriptCode }]);
    jest
      .requireMock<{ getFromLocalStorage: jest.Mock<unknown, []> }>("modules/localStorage")
      .getFromLocalStorage.mockReturnValue(saved);
    activeLanguage = jest.requireActual<typeof import("app/i18n")>("app/i18n").activeLanguage;
  });
  return activeLanguage;
};

describe("language at startup", () => {
  it.each([
    ["en", "en"],
    ["sr", "sr-Cyrl"],
    ["sr-Cyrl", "sr-Cyrl"],
    ["sr-Latn", "sr-Latn"],
    ["de", "de"],
    ["es", "es"],
    ["fr", "fr"],
    ["it", "it"],
    ["pt", "pt-BR"],
    ["ru", "ru"],
    ["uk", "uk"],
    ["ja", "en"],
  ])("follows a phone in %s when nothing is saved", (device, expected) => {
    expect(startWith(null, device)).toBe(expected);
  });

  it("prefers the saved language over the phone", () => {
    expect(startWith("en", "sr")).toBe("en");
    expect(startWith("sr-Latn", "en")).toBe("sr-Latn");
  });

  it("follows the phone when the saved language is not supported", () => {
    expect(startWith("xx", "sr-Latn")).toBe("sr-Latn");
  });
});
