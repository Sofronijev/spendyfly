import * as SecureStore from "expo-secure-store";
import { getFromLocalStorage } from "modules/localStorage";

jest.mock("expo-secure-store", () => ({ getItem: jest.fn() }));

const getItem = jest.mocked(SecureStore.getItem);

describe("getFromLocalStorage", () => {
  it("returns the stored value", () => {
    getItem.mockReturnValue('{"showTotalBalance":false}');

    expect(getFromLocalStorage("key")).toEqual({ showTotalBalance: false });
  });

  it("returns null when nothing is stored", () => {
    getItem.mockReturnValue(null);

    expect(getFromLocalStorage("key")).toBeNull();
  });

  // Providers read it while rendering, above the recovery screen: a throw would crash every launch
  it("returns null instead of throwing for an unreadable value", () => {
    getItem.mockReturnValue("{not json");

    expect(getFromLocalStorage("key")).toBeNull();
  });

  it("returns null instead of throwing when the store fails", () => {
    getItem.mockImplementation(() => {
      throw new Error("Keystore unavailable");
    });

    expect(getFromLocalStorage("key")).toBeNull();
  });
});
