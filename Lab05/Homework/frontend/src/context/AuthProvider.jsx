import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut } from '@firebase/auth'
import { AuthContext } from './authContext.js'
import { auth, googleProvider } from '../lib/firebase.js'

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(!auth)
  useEffect(() => {
    if (!auth) return
    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setReady(true)
    })
  }, [])
  return <AuthContext.Provider value={{
    user, ready, configured: Boolean(auth),
    login: () => signInWithPopup(auth, googleProvider),
    logout: () => signOut(auth),
  }}>{children}</AuthContext.Provider>
}
