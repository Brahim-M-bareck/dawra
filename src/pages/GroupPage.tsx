import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useSession } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { message, money } from '../lib/types'
import { currentMonth, useGroup } from '../lib/useGroup'
import { Button, ErrorMessage, Icon, Loading } from '../components/ui'

export default function GroupPage() {
  const { id = '' } = useParams()
  const session = useSession()!
  const [month, setMonth] = useState(currentMonth)
  const { group, members, contributions, order, loading, error, live, reload } =
    useGroup(id, month)
  const [actionError, setActionError] = useState('')
  const [pending, setPending] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  async function toggle(userId: string, paid: boolean) {
    setPending(userId)
    setActionError('')
    try {
      const existing = contributions.some((c) => c.user_id === userId)
      const result = existing
        ? await supabase
            .from('contributions')
            .update({ paid })
            .eq('group_id', id)
            .eq('user_id', userId)
            .eq('month', month)
            .select()
        : await supabase
            .from('contributions')
            .insert({ group_id: id, user_id: userId, month, paid })
            .select()
      if (result.error) throw result.error
      if (!result.data?.length) throw new Error('Mise à jour refusée')
      await reload()
    } catch (error) {
      setActionError(message(error))
    } finally {
      setPending(null)
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(group!.invite_code)
      setCopied(true)
    } catch {
      setActionError('Copie impossible. Sélectionnez le code pour le copier.')
    }
  }
  if (loading) return <Loading />
  if (!group)
    return (
      <>
        <Link to="/" className="text-sm text-primary">
          ← Mes groupes
        </Link>
        <ErrorMessage text={error || 'Groupe introuvable.'} />
        <Button secondary onClick={reload}>
          Réessayer
        </Button>
      </>
    )
  const admin = group.admin_id === session.user.id
  return (
    <>
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm text-on-surface-variant"
      >
        <Icon name="arrow_back" />
        Mes groupes
      </Link>
      <section className="space-y-3 rounded-lg border border-outline bg-surface-container p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="break-words text-2xl font-semibold">{group.name}</h1>
            <p className="mt-1 text-sm text-on-surface-variant">
              {money(group.monthly_amount)} / mois
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-primary/30 bg-primary-container px-2 py-1 text-xs text-primary">
            {members.length} membres
          </span>
        </div>
        <div className="flex items-center justify-between border-t border-outline pt-3">
          <span className="text-xs text-on-surface-variant">
            Code :{' '}
            <code className="ml-1 rounded border border-outline bg-surface-container-lowest px-2 py-1 font-mono text-sm tracking-widest text-on-surface">
              {group.invite_code}
            </code>
          </span>
          <Button secondary onClick={copy} className="px-2 py-1 text-xs">
            <Icon name="content_copy" />
            {copied ? 'Copié !' : 'Copier'}
          </Button>
        </div>
      </section>
      <ErrorMessage text={error || actionError} />
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-semibold">Cotisations du mois</h2>
          <span
            role="status"
            className="inline-flex items-center gap-2 rounded-full border border-outline bg-surface-container px-2.5 py-1 text-xs"
          >
            <span
              className={`size-2 rounded-full ${live ? 'animate-pulse bg-primary' : 'bg-on-surface-variant'}`}
            />
            {live ? 'En direct' : 'Reconnexion…'}
          </span>
        </div>
        <label className="flex items-center justify-between gap-2 text-xs text-on-surface-variant">
          Mois
          <input
            aria-label="Mois des cotisations"
            type="month"
            disabled={pending !== null}
            value={month.slice(0, 7)}
            onChange={(e) => {
              if (e.target.value) setMonth(`${e.target.value}-01`)
            }}
            className="rounded-lg border border-outline bg-surface-container px-3 py-2 text-on-surface"
          />
        </label>
        <div className="overflow-x-auto rounded-lg border border-outline bg-surface-container">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-container-high text-on-surface-variant">
              <tr>
                <th scope="col" className="p-3 font-medium">
                  Membre
                </th>
                <th scope="col" className="p-3 font-medium">
                  Statut
                </th>
                <th scope="col" className="p-3 text-right font-medium">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => {
                const paid =
                  contributions.find((c) => c.user_id === member.user_id)
                    ?.paid ?? false
                const allowed = admin || member.user_id === session.user.id
                return (
                  <tr key={member.user_id} className="border-t border-outline">
                    <th
                      scope="row"
                      className="max-w-36 break-words p-3 font-normal"
                    >
                      {member.profiles.display_name}
                      {member.user_id === session.user.id && (
                        <span className="block text-[10px] text-on-surface-variant">
                          Vous
                        </span>
                      )}
                    </th>
                    <td className="p-2">
                      <span
                        className={`whitespace-nowrap rounded-full border px-2 py-1 text-[11px] ${paid ? 'border-primary/30 bg-primary-container text-primary' : 'border-outline bg-pending text-on-pending'}`}
                      >
                        {paid ? 'Payé' : 'En attente'}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <input
                        type="checkbox"
                        aria-label={`Cotisation de ${member.profiles.display_name}`}
                        checked={paid}
                        disabled={!allowed || pending !== null}
                        onChange={(e) =>
                          void toggle(member.user_id, e.target.checked)
                        }
                        className="size-4 accent-primary disabled:opacity-40"
                      />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-on-surface-variant">
          {admin
            ? 'Vous pouvez mettre à jour les cotisations de tous les membres.'
            : 'Vous pouvez mettre à jour votre propre cotisation.'}
        </p>
      </section>
      <section className="space-y-3">
        <h2 className="font-semibold">Ordre des bénéficiaires</h2>
        {order.length ? (
          <ol className="divide-y divide-outline rounded-lg border border-outline bg-surface-container">
            {order.map((entry) => (
              <li key={entry.user_id} className="flex items-center gap-3 p-3">
                <span className="flex size-7 items-center justify-center rounded bg-primary-container font-mono text-sm text-primary">
                  {entry.position}
                </span>
                <span className="text-sm">
                  {members.find((m) => m.user_id === entry.user_id)?.profiles
                    .display_name ?? 'Membre'}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="rounded-lg border border-outline p-4 text-sm text-on-surface-variant">
            L'ordre sera révélé après le tirage. Réunissez tous les membres
            avant de le lancer.
          </p>
        )}
        {admin && !order.length && (
          <Link
            to={`/groupes/${id}/tirage`}
            className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-on-primary"
          >
            <Icon name="shuffle" />
            Tirer au sort
          </Link>
        )}
        {!!order.length && (
          <Link
            to={`/groupes/${id}/tirage`}
            className="block text-center text-sm text-primary"
          >
            Voir le tirage
          </Link>
        )}
      </section>
    </>
  )
}
