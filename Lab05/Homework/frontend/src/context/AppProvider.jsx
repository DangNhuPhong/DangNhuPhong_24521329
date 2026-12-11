import { useReducer } from 'react'
import { appReducer, initialState } from './appReducer.js'
import { DispatchContext, StateContext } from './appContexts.js'

export default function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState)
  return <DispatchContext.Provider value={dispatch}>
    <StateContext.Provider value={state}>{children}</StateContext.Provider>
  </DispatchContext.Provider>
}
