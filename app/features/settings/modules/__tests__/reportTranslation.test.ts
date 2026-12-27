import { Alert, Linking } from "react-native";
import { version } from "../../../../../package.json";
import { reportTranslation } from "../reportTranslation";

describe("reportTranslation", () => {
  afterEach(() => jest.restoreAllMocks());

  it("opens an email with the language and app version filled in", async () => {
    const openURL = jest.spyOn(Linking, "openURL").mockResolvedValue();

    await reportTranslation();

    const url = decodeURIComponent(openURL.mock.calls[0][0]);
    expect(url).toMatch(/^mailto:spendyfly\+translation@gmail\.com\?subject=/);
    expect(url).toContain("Language: English");
    expect(url).toContain(`App version: ${version}`);
  });

  it("shows the address when no email app opens", async () => {
    jest.spyOn(Linking, "openURL").mockRejectedValue(new Error("no email app"));
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => undefined);

    await reportTranslation();

    expect(alert).toHaveBeenCalledWith(
      "Error",
      expect.stringContaining("spendyfly+translation@gmail.com"),
    );
  });
});
