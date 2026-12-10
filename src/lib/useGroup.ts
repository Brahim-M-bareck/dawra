import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './supabase'
import {
  message,
  type Contribution,
  type DrawEntry,
  type Group,
  type Member,
} from './types'

export function useGroup(id: string, month: string) {
  const [group, setGroup] = useState<Group | null>(null)
  const [members, setMembers] = useState<Member[]>([])
  const [contributions, setContributions] = useState<Contribution[]>([])
  const [order, setOrder] = useState<DrawEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [live, setLive] = useState(false)
  const version = useRef(0)
  const reload = useCallback(async () => {
    const request = ++version.current
    try {
      const results = await Promise.all([
        supabase.from('groups').select('*').eq('id', id).single(),
        supabase
          .from('members')
          .select('user_id, profiles(display_name)')
          .eq('group_id', id)
          .order('joined_at'),
        supabase
          .from('contributions')
          .select('*')
          .eq('group_id', id)
          .eq('month', month),
        supabase
          .from('draw_order')
          .select('*')
          .eq('group_id', id)
          .order('position'),
      ])
      if (request !== version.current) return
      const failure = results.find((r) => r.error)?.error
      if (failure) throw failure
      setGroup(results[0].data as Group)
      setMembers(results[1].data as unknown as Member[])
      setContributions(results[2].data as Contribution[])
      setOrder(results[3].data as DrawEntry[])
      setError('')
    } catch (error) {
      if (request === version.current) setError(message(error))
    } finally {
      if (request === version.current) setLoading(false)
    }
  }, [id, month])
  useEffect(() => {
    setLoading(true)
    setLive(false)
    void reload()
    const channel = supabase.channel(`group-${id}-${month}`)
    for (const table of ['contributions', 'draw_order', 'members']) {
      channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table, filter: `group_id=eq.${id}` },
        () => {
          void reload()
        },
      )
    }
    channel.subscribe((status) => {
      setLive(status === 'SUBSCRIBED')
      if (status === 'SUBSCRIBED') void reload()
    })
    const refresh = () => {
      if (document.visibilityState === 'visible') void reload()
    }
    document.addEventListener('visibilitychange', refresh)
    return () => {
      version.current++
      void supabase.removeChannel(channel)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [id, month, reload])
  return { group, members, contributions, order, loading, error, live, reload }
}
export function currentMonth() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`
}
