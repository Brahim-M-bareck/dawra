import {
  BrowserRouter,
  Link,
  Navigate,
  Outlet,
  Route,
  Routes,
} from 'react-router-dom'
import { useState } from 'react'
import { AuthProvider, useSession } from './lib/auth'
import { supabase } from './lib/supabase'
import { message } from './lib/types'
import { ErrorMessage, Footer, Icon, Logo } from './components/ui'
import Login from './pages/Login'
import Groups from './pages/Groups'
import GroupPage from './pages/GroupPage'
import Draw from './pages/Draw'

function Protected() {
  return useSession() ? <Outlet /> : <Navigate to="/connexion" replace />
}
function Layout() {
  const [error, setError] = useState('')
  async function logout() {
    const { error } = await supabase.auth.signOut()
    if (error) setError(message(error))
  }
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-outline">
        <div className="mx-auto flex h-16 max-w-md items-center justify-between px-4">
          <Link to="/" aria-label="Tontine — Mes groupes">
            <Logo />
          </Link>
          <button
            onClick={logout}
            title="Se déconnecter"
            aria-label="Se déconnecter"
            className="p-2 text-on-surface-variant hover:text-primary"
          >
            <Icon name="logout" />
          </button>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 py-6">
        <ErrorMessage text={error} />
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/connexion" element={<Login />} />
          <Route element={<Protected />}>
            <Route element={<Layout />}>
              <Route index element={<Groups />} />
              <Route path="/groupes/:id" element={<GroupPage />} />
            </Route>
            <Route path="/groupes/:id/tirage" element={<Draw />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
