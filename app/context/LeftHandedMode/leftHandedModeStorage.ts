import { getFromLocalStorage, storeToLocalStorage } from "modules/localStorage";

const LEFT_HANDED_MODE_KEY = "LEFT_HANDED_MODE";

export const getLeftHandedMode = (): boolean =>
  getFromLocalStorage<boolean>(LEFT_HANDED_MODE_KEY) === true;

export const setLeftHandedMode = async (enabled: boolean): Promise<boolean> => {
  try {
    await storeToLocalStorage(LEFT_HANDED_MODE_KEY, enabled);
    return true;
  } catch (err) {
    console.error("Failed to save left-handed mode:", err);
    return false;
  }
};
