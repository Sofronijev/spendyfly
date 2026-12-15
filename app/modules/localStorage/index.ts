import * as SecureStore from "expo-secure-store";

export const storeToLocalStorage = async <T>(key: string, data: T) => {
  try {
    return await SecureStore.setItemAsync(key, JSON.stringify(data));
  } catch (error) {
    throw error;
  }
};

// Read while rendering providers above the recovery screen, so it must never throw
export const getFromLocalStorage = <T>(key: string): T | null => {
  try {
    const data = SecureStore.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

export const removeFromLocalStorage = async (key: string) => {
  try {
    await SecureStore.deleteItemAsync(key);
  } catch (error) {
    throw error;
  }
};
