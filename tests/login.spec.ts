import { test, expect } from '@playwright/test'

test('la connexion est accessible sur mobile et protège les groupes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/groupes/00000000-0000-0000-0000-000000000001')
  await expect(page).toHaveURL(/connexion/)
  await expect(
    page.getByRole('heading', { name: 'Bienvenue sur Tontine' }),
  ).toBeVisible()
  await expect(page.getByLabel('Email')).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Recevoir le lien magique' }),
  ).toBeVisible()
  await expect(
    page.getByText(
      "Cette app suit les cotisations, elle ne déplace pas d'argent.",
    ),
  ).toBeVisible()
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true)
})
