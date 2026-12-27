import { Alert, Linking, Platform } from "react-native";
import { version } from "../../../../../package.json";
import { reportProblem } from "../reportProblem";

describe("reportProblem", () => {
  afterEach(() => jest.restoreAllMocks());

  it("opens an email with the language, app and system version filled in", async () => {
    const openURL = jest.spyOn(Linking, "openURL").mockResolvedValue();

    await reportProblem();

    const url = decodeURIComponent(openURL.mock.calls[0][0]);
    expect(url).toMatch(/^mailto:spendyfly\+feedback@gmail\.com\?subject=/);
    expect(url).toContain("Language: English");
    expect(url).toContain(`App version: ${version}`);
    expect(url).toContain(`Phone: ${Platform.OS} ${Platform.Version}`);
  });

  it("shows the address when no email app opens", async () => {
    jest.spyOn(Linking, "openURL").mockRejectedValue(new Error("no email app"));
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => undefined);

    await reportProblem();

    expect(alert).toHaveBeenCalledWith(
      "Error",
      expect.stringContaining("spendyfly+feedback@gmail.com"),
    );
  });
});
