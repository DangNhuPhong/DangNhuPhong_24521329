import { createContext, useContext } from 'react'

export const StateContext = createContext(null)
export const DispatchContext = createContext(null)
export const useAppState = () => useContext(StateContext)
export const useAppDispatch = () => useContext(DispatchContext)
