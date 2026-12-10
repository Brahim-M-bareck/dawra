import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'
import { ErrorMessage, Loading } from '../components/ui'
import { message } from './types'

const AuthContext = createContext<Session | null>(null)
export const useSession = () => useContext(AuthContext)
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      if (active) {
        setSession(next)
        setLoading(false)
      }
    })
    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return
        if (error) setError(message(error))
        setSession(data.session)
        setLoading(false)
      })
      .catch((error) => {
        if (active) {
          setError(message(error))
          setLoading(false)
        }
      })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])
  return (
    <AuthContext.Provider value={session}>
      {error && <ErrorMessage text={error} />}
      {loading ? <Loading /> : children}
    </AuthContext.Provider>
  )
}
