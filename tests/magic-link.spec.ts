import { test, expect } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'

test('envoi réel du lien magique et ouverture de la session', async ({
  page,
  request,
}) => {
  const url = process.env.TONTINE_TEST_URL
  test.skip(!url, 'Instance Supabase locale requise')
  expect(url).toMatch(/^http:\/\/(localhost|127\.0\.0\.1):54321$/)
  const admin = createClient(url!, process.env.TONTINE_TEST_SERVICE_KEY!, {
    auth: { persistSession: false },
  })
  const email = `connexion-${crypto.randomUUID()}@example.com`
  try {
    await page.goto('/connexion')
    await page.getByLabel('Email').fill(email)
    await page.getByRole('button', { name: 'Recevoir le lien magique' }).click()
    await expect(
      page.getByText('Lien magique envoyé ! Vérifiez votre boîte mail.'),
    ).toBeVisible()
    let messageId = ''
    await expect
      .poll(async () => {
        const response = await request.get(
          'http://127.0.0.1:54324/api/v1/messages',
        )
        const data = await response.json()
        const message = data.messages.find(
          (m: { ID: string; To: { Address: string }[] }) =>
            m.To.some((to) => to.Address === email),
        )
        messageId = message?.ID ?? ''
        return messageId
      })
      .not.toBe('')
    const response = await request.get(
      `http://127.0.0.1:54324/api/v1/message/${messageId}`,
    )
    const mail = await response.json()
    const link = (mail.HTML as string)
      .match(/href="([^"]+)"/)?.[1]
      .replaceAll('&amp;', '&')
    expect(link).toContain('/auth/v1/verify')
    await page.goto(link!)
    await expect(
      page.getByRole('heading', { name: 'Mes groupes' }),
    ).toBeVisible()
    await page.getByRole('button', { name: 'Se déconnecter' }).click()
    await expect(
      page.getByRole('heading', { name: 'Bienvenue sur Tontine' }),
    ).toBeVisible()
  } finally {
    const { data } = await admin.auth.admin.listUsers()
    const user = data.users.find((u) => u.email === email)
    if (user) await admin.auth.admin.deleteUser(user.id)
  }
})
