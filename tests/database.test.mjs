import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createClient } from '@supabase/supabase-js'

const url = process.env.TONTINE_TEST_URL
const anonKey = process.env.TONTINE_TEST_ANON_KEY
const serviceKey = process.env.TONTINE_TEST_SERVICE_KEY

test(
  'isolation RLS, cotisations, droits administrateur et tirage définitif',
  { skip: !url },
  async () => {
    assert.match(url, /^http:\/\/(localhost|127\.0\.0\.1):54321$/)
    const admin = createClient(url, serviceKey, {
      auth: { persistSession: false },
    })
    const users = []
    const groups = []
    async function user(name) {
      const email = `${name}-${crypto.randomUUID()}@example.com`
      const password = crypto.randomUUID()
      const { data, error } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { display_name: name },
      })
      assert.ifError(error)
      users.push(data.user.id)
      const client = createClient(url, anonKey, {
        auth: { persistSession: false },
      })
      assert.ifError(
        (await client.auth.signInWithPassword({ email, password })).error,
      )
      return { client, id: data.user.id }
    }
    try {
      const owner = await user('Amina')
      const member = await user('Moussa')
      const outsider = await user('Fatou')
      const created = await owner.client.rpc('create_group', {
        p_name: 'Test Tontine',
        p_amount: 5000,
      })
      assert.ifError(created.error)
      const gid = created.data
      groups.push(gid)
      const { data: group, error } = await owner.client
        .from('groups')
        .select('*')
        .eq('id', gid)
        .single()
      assert.ifError(error)
      assert.match(group.invite_code, /^[A-Z]{6}$/)
      assert.equal(group.admin_id, owner.id)
      assert.ok(
        (await outsider.client.rpc('join_group', { p_code: '000000' })).error,
      )
      assert.ifError(
        (
          await member.client.rpc('join_group', {
            p_code: group.invite_code.toLowerCase(),
          })
        ).error,
      )
      assert.ifError(
        (await member.client.rpc('join_group', { p_code: group.invite_code }))
          .error,
      )
      const members = await owner.client
        .from('members')
        .select('*')
        .eq('group_id', gid)
      assert.equal(members.data.length, 2)
      assert.ok(
        (await member.client.rpc('run_draw', { p_group_id: gid })).error,
      )
      assert.ok(
        (
          await outsider.client
            .from('members')
            .insert({ group_id: gid, user_id: outsider.id })
        ).error,
      )
      const month = '2026-12-01'
      assert.ifError(
        (
          await member.client
            .from('contributions')
            .insert({ group_id: gid, user_id: member.id, month, paid: true })
        ).error,
      )
      assert.ok(
        (
          await member.client
            .from('contributions')
            .insert({ group_id: gid, user_id: owner.id, month, paid: true })
        ).error,
      )
      assert.ifError(
        (
          await owner.client
            .from('contributions')
            .update({ paid: false })
            .eq('group_id', gid)
            .eq('user_id', member.id)
            .eq('month', month)
        ).error,
      )
      const first = await owner.client.rpc('run_draw', { p_group_id: gid })
      assert.ifError(first.error)
      assert.equal(first.data.length, 2)
      assert.deepEqual(
        first.data.map((e) => e.position),
        [1, 2],
      )
      assert.equal(new Set(first.data.map((e) => e.user_id)).size, 2)
      const second = await owner.client.rpc('run_draw', { p_group_id: gid })
      assert.deepEqual(second.data, first.data)
      assert.ok(
        (await outsider.client.rpc('join_group', { p_code: group.invite_code }))
          .error,
      )
      for (const table of [
        'groups',
        'members',
        'contributions',
        'draw_order',
      ]) {
        const result = await outsider.client
          .from(table)
          .select('*')
          .eq(table === 'groups' ? 'id' : 'group_id', gid)
        assert.ifError(result.error)
        assert.deepEqual(result.data, [], `isolation ${table}`)
      }
      const profiles = await outsider.client
        .from('profiles')
        .select('*')
        .in('id', [owner.id, member.id])
      assert.ifError(profiles.error)
      assert.deepEqual(profiles.data, [])
      const visibleProfiles = await member.client
        .from('profiles')
        .select('*')
        .eq('id', owner.id)
      assert.equal(visibleProfiles.data.length, 1)
      const anonymous = createClient(url, anonKey, {
        auth: { persistSession: false },
      })
      assert.ok(
        (
          await anonymous.rpc('create_group', {
            p_name: 'Interdit',
            p_amount: 1,
          })
        ).error,
      )
      assert.ok((await anonymous.from('groups').select('*')).error)
    } finally {
      for (const gid of groups)
        assert.ifError(
          (await admin.from('groups').delete().eq('id', gid)).error,
        )
      for (const uid of users)
        assert.ifError((await admin.auth.admin.deleteUser(uid)).error)
    }
  },
)
