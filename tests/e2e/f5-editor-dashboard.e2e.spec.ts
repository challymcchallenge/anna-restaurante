import { expect, test, type Page } from '@playwright/test'

import {
  cleanupTestUser,
  seedTestEditor,
  seedTestEditorWithoutTenant,
  testEditor,
  testEditorWithoutTenant,
} from '../helpers/seedUser'

const BASE = 'http://localhost:3000'

/**
 * 04.12.2026: pe producție, Editorul (fără niciun restaurant atribuit) se autentifica, dar tabloul
 * de bord (/admin) cădea cu „Forbidden: Nu aveți voie să efectuați această acțiune.” (403 aruncat
 * la randare pe server → „This page couldn't load”). Tabloul de bord trebuie să se deschidă pentru
 * orice Editor; fără restaurant atribuit, spune ce lipsește în loc să cadă.
 */

/** Autentificare fără să aștepte tabloul de bord (ca să vedem eroarea, nu un timeout). */
async function signIn(page: Page, user: { email: string; password: string }) {
  await page.goto(`${BASE}/admin/login`)
  await page.fill('#field-email', user.email)
  await page.fill('#field-password', user.password)
  await page.click('button[type="submit"]')
  await page.waitForURL(`${BASE}/admin`, { timeout: 60_000 })
}

test.describe('Tabloul de bord · Editor', () => {
  test.beforeAll(async () => {
    await seedTestEditor()
    await seedTestEditorWithoutTenant()
  })
  test.afterAll(async () => {
    await cleanupTestUser()
  })

  test('Editorul fără restaurant atribuit vede tabloul de bord și ce lipsește, nu o eroare de server', async ({ page }) => {
    const serverErrors: string[] = []
    page.on('response', (r) => {
      if (r.url().startsWith(`${BASE}/admin`) && r.status() >= 500) serverErrors.push(`${r.status()} ${r.url()}`)
    })
    await signIn(page, testEditorWithoutTenant)
    await page.goto(`${BASE}/admin`)
    await expect(page.getByText("This page couldn't load")).toHaveCount(0)
    await expect(page.getByText(/niciun restaurant atribuit/i)).toBeVisible({ timeout: 60_000 })
    await expect(page.getByTestId('placeholder-total')).toHaveText('0')
    expect(serverErrors).toEqual([])
  })

  test('Editorul cu restaurant atribuit vede contorul de conținut provizoriu', async ({ page }) => {
    await signIn(page, testEditor)
    await page.goto(`${BASE}/admin`)
    await expect(page.getByTestId('placeholder-total')).toHaveText(/^\d+$/, { timeout: 60_000 })
    await expect(page.getByText(/niciun restaurant atribuit/i)).toHaveCount(0)
  })
})
