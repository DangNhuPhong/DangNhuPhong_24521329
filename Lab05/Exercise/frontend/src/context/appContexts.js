import { createContext, useContext } from "react";
export const AppStateContext = createContext(null);
export const AppDispatchContext = createContext(null);
export const useAppState = () => useContext(AppStateContext);
export const useAppDispatch = () => useContext(AppDispatchContext);
