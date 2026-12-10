import { test, expect, type Page } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'

test('création, adhésion, cotisation en direct et tirage enregistré', async ({
  page,
  browser,
}) => {
  const url = process.env.TONTINE_TEST_URL
  test.skip(!url, 'Instance Supabase locale requise')
  expect(url).toMatch(/^http:\/\/(localhost|127\.0\.0\.1):54321$/)
  const admin = createClient(url!, process.env.TONTINE_TEST_SERVICE_KEY!, {
    auth: { persistSession: false },
  })
  const users: string[] = []
  let groupId: string | undefined
  const memberContext = await browser.newContext({ locale: 'fr-FR' })
  const memberPage = await memberContext.newPage()
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  memberPage.on('pageerror', (error) => errors.push(error.message))
  async function login(target: Page, name: string) {
    const email = `${name.toLowerCase()}-${crypto.randomUUID()}@example.com`
    const created = await admin.auth.admin.createUser({
      email,
      email_confirm: true,
      user_metadata: { display_name: name },
    })
    expect(created.error).toBeNull()
    users.push(created.data.user!.id)
    const link = await admin.auth.admin.generateLink({
      type: 'magiclink',
      email,
      options: { redirectTo: 'http://localhost:5173' },
    })
    expect(link.error).toBeNull()
    await target.goto(link.data.properties!.action_link)
    await expect(
      target.getByRole('heading', { name: 'Mes groupes' }),
    ).toBeVisible()
  }
  try {
    await login(page, 'Amina')
    await login(memberPage, 'Moussa')
    await page.getByRole('button', { name: 'Créer un groupe' }).click()
    const modal = page.getByRole('dialog')
    await modal.getByLabel('Nom du groupe').fill('Tontine de test')
    await modal.getByLabel('Cotisation mensuelle (MRU)').fill('5000')
    await modal.getByRole('button', { name: 'Créer un groupe' }).click()
    await expect(
      page.getByRole('heading', { name: 'Tontine de test' }),
    ).toBeVisible()
    groupId = new URL(page.url()).pathname.split('/')[2]
    const code = await page.locator('code').innerText()
    expect(code).toMatch(/^[A-Z]{6}$/)
    await expect(page.getByText('En direct', { exact: true })).toBeVisible()
    await memberPage
      .getByRole('button', { name: 'Rejoindre avec un code' })
      .click()
    await memberPage.getByLabel("Code d'invitation").fill(code)
    await memberPage
      .getByRole('dialog')
      .getByRole('button', { name: 'Rejoindre un groupe' })
      .click()
    await expect(
      memberPage.getByRole('heading', { name: 'Tontine de test' }),
    ).toBeVisible()
    await expect(page.getByText('2 membres', { exact: true })).toBeVisible()
    await expect(page.getByText('En direct', { exact: true })).toBeVisible()
    await expect(
      memberPage.getByRole('checkbox', { name: 'Cotisation de Amina' }),
    ).toBeDisabled()
    await memberPage
      .getByRole('checkbox', { name: 'Cotisation de Moussa' })
      .click()
    await expect(
      memberPage.getByRole('checkbox', { name: 'Cotisation de Moussa' }),
    ).toBeChecked()
    await expect(
      page
        .getByRole('row')
        .filter({ hasText: 'Moussa' })
        .getByText('Payé', { exact: true }),
    ).toBeVisible()
    await expect(
      memberPage.getByRole('link', { name: 'Tirer au sort' }),
    ).toHaveCount(0)
    await page.getByRole('link', { name: 'Tirer au sort' }).click()
    await page.getByRole('button', { name: 'Tirer au sort' }).click()
    await expect(page.getByText('Mélange en cours…')).toBeVisible()
    await expect(page.getByRole('listitem')).toHaveCount(2)
    await expect(memberPage.getByRole('listitem')).toHaveCount(2)
    await page.getByRole('link', { name: 'Retour au groupe' }).click()
    await page.reload()
    await expect(page.getByRole('listitem')).toHaveCount(2)
    await expect(page.getByRole('link', { name: 'Tirer au sort' })).toHaveCount(
      0,
    )
    expect(errors).toEqual([])
  } finally {
    await memberContext.close()
    if (groupId) await admin.from('groups').delete().eq('id', groupId)
    for (const id of users) await admin.auth.admin.deleteUser(id)
  }
})
