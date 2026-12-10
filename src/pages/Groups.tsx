import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { message, money, type Group } from '../lib/types'
import {
  Button,
  ErrorMessage,
  Icon,
  inputClass,
  Loading,
  Modal,
} from '../components/ui'

export default function Groups() {
  const [groups, setGroups] = useState<
    (Group & { members: { count: number }[] })[]
  >([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modal, setModal] = useState<'create' | 'join' | null>(null)
  useEffect(() => {
    let active = true
    supabase
      .from('groups')
      .select('*, members(count)')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!active) return
        if (error) setError(message(error))
        else setGroups(data ?? [])
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])
  return (
    <>
      <h1 className="text-2xl font-semibold">Mes groupes</h1>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button onClick={() => setModal('create')}>
          <Icon name="add" />
          Créer un groupe
        </Button>
        <Button secondary onClick={() => setModal('join')}>
          Rejoindre avec un code
        </Button>
      </div>
      <ErrorMessage text={error} />
      {loading ? (
        <Loading />
      ) : groups.length === 0 && !error ? (
        <p className="rounded-lg border border-dashed border-outline-variant p-8 text-center text-sm text-on-surface-variant">
          Votre cercle commence ici.
          <br />
          Créez un groupe ou rejoignez vos proches.
        </p>
      ) : (
        <section aria-label="Liste des groupes" className="space-y-3">
          {groups.map((group) => (
            <Link
              key={group.id}
              to={`/groupes/${group.id}`}
              className="block space-y-3 rounded-lg border border-outline bg-surface-container p-4 hover:border-outline-variant"
            >
              <h2 className="font-semibold">{group.name}</h2>
              <p className="text-sm text-on-surface-variant">
                {money(group.monthly_amount)} / mois
              </p>
              <div className="flex items-center justify-between border-t border-outline pt-2 text-sm text-on-surface-variant">
                <span>{group.members[0]?.count ?? 0} membres</span>
                <Icon name="chevron_right" />
              </div>
            </Link>
          ))}
        </section>
      )}
      {modal && <GroupModal mode={modal} onClose={() => setModal(null)} />}
    </>
  )
}
function GroupModal({
  mode,
  onClose,
}: {
  mode: 'create' | 'join'
  onClose: () => void
}) {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const title = mode === 'create' ? 'Créer un groupe' : 'Rejoindre un groupe'
  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { data, error } =
        mode === 'create'
          ? await supabase.rpc('create_group', {
              p_name: name.trim(),
              p_amount: Number(amount),
            })
          : await supabase.rpc('join_group', {
              p_code: code.trim().toUpperCase(),
            })
      if (error) throw error
      navigate(`/groupes/${data}`)
    } catch (error) {
      setError(message(error))
      setBusy(false)
    }
  }
  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {mode === 'create' ? (
          <>
            <label className="block space-y-2 text-sm">
              Nom du groupe
              <input
                autoFocus
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tontine Famille"
                className={inputClass}
              />
            </label>
            <label className="block space-y-2 text-sm">
              Cotisation mensuelle (MRU)
              <input
                required
                type="number"
                min="0.01"
                max="9999999999.99"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="5 000"
                className={inputClass}
              />
            </label>
          </>
        ) : (
          <label className="block space-y-2 text-sm">
            Code d'invitation
            <input
              autoFocus
              required
              pattern="[A-Za-z]{6}"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="ABCDEF"
              className={`${inputClass} font-mono uppercase tracking-widest`}
            />
            <span className="block text-xs text-on-surface-variant">
              Les 6 lettres partagées par votre groupe.
            </span>
          </label>
        )}
        <ErrorMessage text={error} />
        <Button className="w-full" disabled={busy}>
          {busy ? 'Veuillez patienter…' : title}
        </Button>
      </form>
    </Modal>
  )
}
