import { getFromLocalStorage, storeToLocalStorage } from "modules/localStorage";
import {
  getLeftHandedMode,
  setLeftHandedMode,
} from "app/context/LeftHandedMode/leftHandedModeStorage";

jest.mock("modules/localStorage", () => ({
  getFromLocalStorage: jest.fn(),
  storeToLocalStorage: jest.fn(),
}));

const stored = jest.mocked(getFromLocalStorage);
const store = jest.mocked(storeToLocalStorage);

beforeEach(() => {
  jest.clearAllMocks();
});

describe("getLeftHandedMode", () => {
  it("is off when nothing is saved", () => {
    stored.mockReturnValue(null);
    expect(getLeftHandedMode()).toBe(false);
  });

  it("returns the saved value", () => {
    stored.mockReturnValue(true);
    expect(getLeftHandedMode()).toBe(true);
  });
});

describe("setLeftHandedMode", () => {
  it("saves the value", async () => {
    expect(await setLeftHandedMode(true)).toBe(true);
    expect(store).toHaveBeenCalledWith("LEFT_HANDED_MODE", true);
  });

  it("reports a failed save instead of throwing", async () => {
    store.mockRejectedValueOnce(new Error("storage full"));
    jest.spyOn(console, "error").mockImplementation(() => {});
    expect(await setLeftHandedMode(true)).toBe(false);
  });
});
