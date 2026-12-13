import { createContext, useContext, useState, ReactNode } from "react";
import { getLeftHandedMode, setLeftHandedMode } from "./leftHandedModeStorage";

type LeftHandedModeContextType = {
  isLeftHanded: boolean;
  setLeftHanded: (enabled: boolean) => void;
};

const LeftHandedModeContext = createContext<LeftHandedModeContextType | undefined>(undefined);

export const LeftHandedModeProvider = ({ children }: { children: ReactNode }) => {
  const [isLeftHanded, setIsLeftHanded] = useState(getLeftHandedMode);

  const setLeftHanded = (enabled: boolean) => {
    setIsLeftHanded(enabled);
    setLeftHandedMode(enabled);
  };

  return (
    <LeftHandedModeContext.Provider value={{ isLeftHanded, setLeftHanded }}>
      {children}
    </LeftHandedModeContext.Provider>
  );
};

export const useLeftHandedMode = () => {
  const context = useContext(LeftHandedModeContext);
  if (!context) throw new Error("useLeftHandedMode must be used within a LeftHandedModeProvider");
  return context;
};
