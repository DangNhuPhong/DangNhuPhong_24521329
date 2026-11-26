import { createContext, useContext } from "react";
export const AppealContext = createContext(null);
export function useAppealContext() {
  const context = useContext(AppealContext);
  if (!context) throw new Error("Appeal field must be inside AppealContext");
  return context;
}
