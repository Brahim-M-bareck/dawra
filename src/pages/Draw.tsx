import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useSession } from '../lib/auth'
import { currentMonth, useGroup } from '../lib/useGroup'
import { supabase } from '../lib/supabase'
import { message, type DrawEntry } from '../lib/types'
import { Button, ErrorMessage, Footer, Icon, Loading } from '../components/ui'

export default function Draw() {
  const { id = '' } = useParams()
  const session = useSession()!
  const { group, members, order, loading, error } = useGroup(id, currentMonth())
  const [result, setResult] = useState<DrawEntry[] | null>(null)
  const [phase, setPhase] = useState<'idle' | 'shuffling' | 'reveal' | 'done'>(
    'idle',
  )
  const [tick, setTick] = useState(0)
  const [visible, setVisible] = useState(0)
  const [actionError, setActionError] = useState('')
  useEffect(() => {
    if (phase !== 'shuffling') return
    const timer = window.setInterval(() => setTick((t) => t + 1), 90)
    return () => window.clearInterval(timer)
  }, [phase])
  useEffect(() => {
    if (phase !== 'shuffling' || !result) return
    const timer = window.setTimeout(() => setPhase('reveal'), 1800)
    return () => window.clearTimeout(timer)
  }, [phase, result])
  useEffect(() => {
    if (phase !== 'reveal' || !result) return
    const timer = window.setInterval(
      () => setVisible((v) => Math.min(v + 1, result.length)),
      400,
    )
    return () => window.clearInterval(timer)
  }, [phase, result])
  useEffect(() => {
    if (result && visible === result.length && phase === 'reveal')
      setPhase('done')
  }, [visible, result, phase])
  async function draw() {
    setActionError('')
    setPhase('shuffling')
    setResult(null)
    setVisible(0)
    try {
      const { data, error } = await supabase.rpc('run_draw', { p_group_id: id })
      if (error) throw error
      setResult(data as DrawEntry[])
    } catch (error) {
      setActionError(message(error))
      setPhase('idle')
    }
  }
  const shown = phase === 'idle' ? order : (result ?? []).slice(0, visible)
  return (
    <div className="flex min-h-screen flex-col">
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-6 px-6 py-12">
        <header className="space-y-2 text-center">
          <p className="text-sm text-primary">{group?.name ?? 'Tontine'}</p>
          <h1 className="text-3xl font-bold md:text-4xl">Tirage au sort</h1>
          <p className="text-sm text-on-surface-variant">
            Ordre officiel des bénéficiaires révélé un par un
          </p>
        </header>
        <ErrorMessage text={error || actionError} />
        {loading && <Loading />}
        {phase === 'shuffling' && (
          <div
            role="status"
            className="glow-primary w-full max-w-md rounded-lg border border-primary/40 bg-surface-container p-6 text-center"
          >
            <p className="mb-2 text-xs text-primary">Mélange en cours…</p>
            <p aria-hidden="true" className="text-2xl font-semibold">
              {members[tick % members.length]?.profiles.display_name ?? '…'}
            </p>
          </div>
        )}
        <ol
          aria-live="polite"
          className="grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {shown.map((entry) => (
            <li
              key={entry.user_id}
              className="animate-reveal glow-primary flex items-center gap-4 rounded-lg border border-primary/35 bg-surface-container p-6"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary-container font-mono text-2xl text-primary">
                {entry.position}
              </span>
              <div>
                <p className="text-xs text-primary">
                  {entry.position === 1 ? '1er' : `${entry.position}e`} tour
                </p>
                <p className="break-words text-lg font-semibold">
                  {members.find((m) => m.user_id === entry.user_id)?.profiles
                    .display_name ?? 'Membre'}
                </p>
              </div>
            </li>
          ))}
        </ol>
        {!loading &&
          phase === 'idle' &&
          order.length === 0 &&
          group &&
          (group.admin_id === session.user.id ? (
            <div className="max-w-md space-y-4 text-center">
              <p className="text-sm text-on-surface-variant">
                Le tirage est définitif et ferme les inscriptions au groupe.
              </p>
              <Button disabled={members.length < 2} onClick={draw}>
                <Icon name="shuffle" />
                Tirer au sort
              </Button>
              {members.length < 2 && (
                <p className="text-xs text-on-surface-variant">
                  Invitez au moins un autre membre.
                </p>
              )}
            </div>
          ) : (
            <p role="status" className="text-sm text-on-surface-variant">
              En attente du tirage par l'administrateur.
            </p>
          ))}
        <Link
          to={`/groupes/${id}`}
          className="inline-flex items-center gap-2 rounded-lg border border-outline-variant px-4 py-2.5 text-sm"
        >
          <Icon name="arrow_back" />
          Retour au groupe
        </Link>
      </main>
      <Footer />
    </div>
  )
}
