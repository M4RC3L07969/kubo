import { expect, test } from '@playwright/test'

/**
 * Idioma: o kubo abre em português para qualquer variação de português do
 * navegador e em inglês para qualquer outra língua; a escolha nas opções vale
 * mais que o navegador.
 */

async function open(page) {
  await page.goto('./')
  await expect(page.getByTestId('scramble')).toBeVisible({ timeout: 20_000 })
}

test.describe('navegador em inglês', () => {
  test.use({ locale: 'en-US' })

  test('abre tudo em inglês', async ({ page }) => {
    await open(page)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US')
    await expect(page).toHaveTitle(/speedcubing timer/)
    await expect(page.getByText('Space starts inspection')).toBeVisible()
    await expect(page.getByRole('combobox', { name: 'Session' })).toContainText('Session 1')
    await expect(page.getByRole('switch', { name: 'Inspection' })).toBeVisible()
    await expect(page.getByText('No times yet.')).toBeVisible()
    await page.getByRole('combobox', { name: 'Event' }).click()
    await expect(page.getByRole('group', { name: 'Blindfolded' })).toBeVisible()
    await expect(page.getByRole('option', { name: 'Last layer' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('link', { name: 'source on GitHub' })).toBeVisible()
    await expect(page.getByTestId('nav-learn').first()).toContainText('Learn')
    await expect(page.getByRole('link', { name: 'privacy' })).toHaveAttribute('href', /privacidade\.html#en$/)

    await page.getByTestId('open-donate').click()
    const dialog = page.getByTestId('donate-dialog')
    await expect(dialog.getByRole('link', { name: 'Donate on Ko-fi' })).toHaveAttribute('href', 'https://ko-fi.com/marcelomaia')
    await expect(dialog.getByRole('img', { name: /Pix/ })).toHaveCount(0)
  })

  test('trocar para português nas opções', async ({ page }) => {
    await open(page)
    await page.getByRole('button', { name: 'Options' }).click()
    await page.getByRole('combobox', { name: 'Language' }).click()
    await page.getByRole('option', { name: 'Português (Brasil)' }).click()
    await expect(page.getByRole('heading', { name: 'Opções' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
    await expect(page.getByText('Nenhum tempo ainda.')).toBeVisible()

    await page.reload()
    await expect(page.getByText('Nenhum tempo ainda.')).toBeVisible()
  })
})

test.describe('navegador em português de Portugal', () => {
  test.use({ locale: 'pt-PT' })

  test('abre em português do Brasil', async ({ page }) => {
    await open(page)
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
    await expect(page.getByText('Nenhum tempo ainda.')).toBeVisible()
  })
})

test.describe('navegador em espanhol', () => {
  test.use({ locale: 'es-ES' })

  test('abre em inglês', async ({ page }) => {
    await open(page)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US')
  })
})
