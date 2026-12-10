import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { useSession } from '../lib/auth'
import { supabase, supabaseConfigured } from '../lib/supabase'
import { message } from '../lib/types'
import {
  Button,
  ErrorMessage,
  Footer,
  inputClass,
  Logo,
} from '../components/ui'

export default function Login() {
  const session = useSession()
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState(() =>
    new URLSearchParams(location.hash.slice(1)).has('error')
      ? 'Ce lien a expiré ou est invalide. Demandez un nouveau lien.'
      : '',
  )
  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setSent(false)
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { emailRedirectTo: window.location.origin },
      })
      if (error) throw error
      setSent(true)
    } catch (error) {
      setError(message(error))
    } finally {
      setBusy(false)
    }
  }
  if (session) return <Navigate to="/" replace />
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <article className="w-full max-w-sm space-y-6 rounded-lg border border-outline bg-surface-container p-6">
          <header className="space-y-4 text-center">
            <Logo />
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                Bienvenue sur Tontine
              </h1>
              <p className="mt-1 text-sm text-on-surface-variant">
                Épargnez en groupe, simplement.
              </p>
            </div>
          </header>
          {!supabaseConfigured && (
            <ErrorMessage text="La connexion Supabase est en cours de configuration." />
          )}
          <form onSubmit={submit} className="space-y-4">
            <label className="block space-y-1.5 text-xs">
              Email
              <input
                autoComplete="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="amina.diallo@gmail.com"
                className={inputClass}
              />
            </label>
            <Button className="w-full" disabled={busy || !supabaseConfigured}>
              {busy ? 'Envoi en cours…' : 'Recevoir le lien magique'}
            </Button>
          </form>
          <ErrorMessage text={error} />
          {sent && (
            <p
              role="status"
              className="rounded-lg border border-primary/30 bg-primary-container p-3 text-sm text-primary"
            >
              Lien magique envoyé ! Vérifiez votre boîte mail.
            </p>
          )}
        </article>
      </main>
      <Footer />
    </div>
  )
}
