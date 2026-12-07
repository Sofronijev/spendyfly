import { getFromLocalStorage, storeToLocalStorage } from "modules/localStorage";
import {
  defaultDashboardOptions,
  getDashboardOptions,
  setDashboardOptions,
} from "app/context/DashboardOptions/dashboardSettingStorage";

jest.mock("modules/localStorage", () => ({
  getFromLocalStorage: jest.fn(),
  storeToLocalStorage: jest.fn(),
}));

const stored = jest.mocked(getFromLocalStorage);
const store = jest.mocked(storeToLocalStorage);

beforeEach(() => {
  jest.clearAllMocks();
});

describe("getDashboardOptions", () => {
  it("uses the defaults when nothing is saved", () => {
    stored.mockReturnValue(null);
    expect(getDashboardOptions()).toEqual(defaultDashboardOptions);
  });

  it("fills options added after the settings were saved", () => {
    stored.mockReturnValue({ showTotalBalance: false });
    expect(getDashboardOptions()).toEqual({ ...defaultDashboardOptions, showTotalBalance: false });
  });
});

describe("setDashboardOptions", () => {
  it("keeps the other saved options when changing one", async () => {
    stored.mockReturnValue({ showTotalBalance: false });
    expect(await setDashboardOptions({ showBalanceTrend: false })).toBe(true);
    expect(store).toHaveBeenCalledWith("DASHBOARD_OPTIONS", {
      ...defaultDashboardOptions,
      showTotalBalance: false,
      showBalanceTrend: false,
    });
  });

  it("reports a failed save instead of throwing", async () => {
    stored.mockReturnValue(null);
    store.mockRejectedValueOnce(new Error("storage full"));
    jest.spyOn(console, "error").mockImplementation(() => {});
    expect(await setDashboardOptions({ showBalanceTrend: false })).toBe(false);
  });
});
