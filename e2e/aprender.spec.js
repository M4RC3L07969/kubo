import { expect, test } from '@playwright/test'

/** Página Aprender: navegação, lições e o cubo 3D. */

test('abrir as lições pelas abas e ver um movimento no cubo', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByTestId('scramble')).toBeVisible({ timeout: 20_000 })
  await page.getByTestId('nav-learn').first().click()
  await expect(page).toHaveURL(/#\/learn$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aprender')
  await page.getByTestId('start-basics').click()
  await expect(page).toHaveURL(/#\/learn\/holding$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Segurando o cubo')
  await expect(page.getByTestId('cube-player').locator('twisty-player')).toHaveCount(1)

  await page.getByTestId('next-lesson').click()
  await expect(page).toHaveURL(/#\/learn\/notation$/)
  await page.getByRole('button', { name: "R'", exact: true }).click()
  await expect(page.getByTestId('current-move')).toHaveText("R'")

  await page.keyboard.down('Space')
  await page.waitForTimeout(500)
  await page.keyboard.up('Space')
  await page.getByTestId('nav-timer').first().click()
  await expect(page.getByTestId('timer-display')).toHaveText('0.00')
  await expect(page.getByTestId('solve-row')).toHaveCount(0)
})

test('início do Aprender separa as trilhas e cada lição mostra só a sua trilha', async ({ page }) => {
  await page.goto('./#/learn')
  const basics = page.getByTestId('track-basics')
  const cfop = page.getByTestId('track-cfop')
  await expect(basics.getByRole('heading', { level: 2 })).toHaveText('Primeiros passos')
  await expect(basics.getByRole('link')).toHaveCount(6)
  await expect(cfop.getByRole('heading', { level: 2 })).toHaveText('CFOP')
  await expect(cfop.getByRole('heading', { level: 3 })).toHaveText(['Começando', 'Última camada completa', 'Extras'])
  await expect(page.getByTestId('track-cfop-progress')).toContainText('Você sabe 0 de')

  await page.goto('./#/learn/timer')
  await expect(page.getByTestId('breadcrumb')).toContainText('Primeiros passos')
  await expect(page.locator('[data-testid^="lesson-"]')).toHaveCount(5)
  await expect(page.getByTestId('next-lesson')).toHaveCount(0)
  await page.getByTestId('next-track').click()
  await expect(page).toHaveURL(/#\/learn\/f2l$/)
  await expect(page.getByTestId('breadcrumb')).toContainText('CFOP')
  await expect(page.locator('[data-testid^="lesson-"]')).toHaveCount(7)

  await page.getByTestId('go-to-timer').click()
  await expect(page.getByTestId('timer-area')).toBeVisible()
  await page.goBack()
  await page.getByTestId('breadcrumb').getByRole('link', { name: 'Aprender' }).click()
  await expect(page).toHaveURL(/#\/learn$/)
})

test('fazer o embaralhamento de exemplo movimento por movimento', async ({ page }) => {
  await page.goto('./#/learn/scrambling')
  const next = page.getByTestId('next-move')
  for (let i = 0; i < 20; i++) await next.click()
  await expect(page.getByTestId('scramble-progress')).toHaveText('Movimento 20 de 20')
  await expect(next).toBeDisabled()
  await expect(page.getByTestId('scramble-image')).toBeVisible()
})

test('lição do timer explica a inspeção e as médias', async ({ page }) => {
  await page.goto('./#/learn/timer')
  await expect(page.getByTestId('lesson')).toContainText('+2 no tempo')
  await expect(page.getByTestId('lesson')).toContainText('12.83')
})

test('método iniciante mostra os 7 passos com os exemplos', async ({ page }) => {
  await page.goto('./#/learn/beginner')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Método iniciante')
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(7)
  await expect(page.getByTestId('beginner-case')).toHaveCount(13)
  const first = page.getByTestId('beginner-case').first()
  await expect(first.locator('twisty-player')).toHaveCount(1)
  await first.getByRole('button', { name: 'Ver' }).click()
  await expect(page.getByTestId('beginner-case').last()).toContainText("R U' R U R U R U' R' U' R2")
})

test('algoritmos: cada conjunto tem todos os casos e abre a animação', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const totals = { f2l: 41, oll2: 10, pll2: 6, oll: 57, coll: 40, vhls: 32, pll: 21 }
  for (const [id, total] of Object.entries(totals)) {
    await page.goto(`./#/learn/${id}`)
    await expect(page.getByTestId('alg-case')).toHaveCount(total)
    await expect(page.getByTestId('alg-case').first().locator('svg polygon, svg rect').first()).toBeVisible()
  }

  await page.getByTestId('alg-case').filter({ hasText: 'Ua' }).click()
  const dialog = page.getByTestId('alg-dialog')
  await expect(dialog.getByRole('heading')).toHaveText('Ua')
  await expect(dialog.locator('twisty-player')).toHaveCount(1)
  await expect(dialog.getByTestId('alg-list').locator('li')).toHaveCount(4)
  await dialog.getByRole('button', { name: 'Copiar' }).first().click()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("y2 M2 U M U2 M' U M2")
  await dialog.getByRole('button', { name: 'Ver' }).nth(1).click()
  await expect(dialog.locator('li').nth(1)).toHaveClass(/bg-muted/)
})

test('algoritmos: a Z mostra o giro do U que falta no final', async ({ page }) => {
  await page.goto('./#/learn/pll')
  await page.getByTestId('alg-case').filter({ hasText: /^Z/ }).click()
  await expect(page.getByTestId('alg-list').locator('li').first()).toContainText('No final, gire')
})

test('progresso: marcar o caso, colar o seu algoritmo e treinar só os que está aprendendo', async ({ page }) => {
  await page.goto('./#/learn/pll')
  const ua = page.getByTestId('alg-case').filter({ has: page.getByText('Ua', { exact: true }) })
  await ua.click()
  const dialog = page.getByTestId('alg-dialog')
  await dialog.getByTestId('level-learning').click()
  await expect(dialog.getByTestId('level-learning')).toHaveAttribute('aria-checked', 'true')

  const input = dialog.getByTestId('custom-alg')
  await input.fill('R U; drop')
  await dialog.getByRole('button', { name: 'Salvar' }).click()
  await expect(dialog.getByTestId('custom-alg-error')).toContainText('Use só letras')
  await input.fill("R U R' U'")
  await dialog.getByRole('button', { name: 'Salvar' }).click()
  await expect(dialog.getByTestId('custom-alg-error')).toContainText('não resolve este caso')
  await input.fill("(R U' R U) R U R U' R' U' R2")
  await dialog.getByRole('button', { name: 'Salvar' }).click()
  await expect(dialog.getByTestId('alg-list').locator('li')).toHaveCount(5)
  await expect(dialog.getByTestId('alg-list').locator('li').first()).toContainText('Seu algoritmo')
  await expect(dialog.getByTestId('my-alg')).toHaveCount(1)
  await page.keyboard.press('Escape')

  await expect(ua.getByTestId('badge-learning')).toBeVisible()
  await expect(ua).toContainText("R U' R U R U R U' R' U' R2")
  await page.getByTestId('alg-filter-learning').click()
  await expect(page.getByTestId('alg-case')).toHaveCount(1)
  await expect(page.getByTestId('progress-summary')).toContainText('0 de 21')

  await page.reload()
  await expect(ua.getByTestId('badge-learning')).toBeVisible()

  await page.getByTestId('nav-timer').first().click()
  await page.getByRole('combobox', { name: 'Modalidade' }).click()
  await page.getByRole('option', { name: 'PLL', exact: true }).click()
  await expect(page.getByTestId('training-cases')).toHaveText('Casos: todos')
  await page.getByTestId('training-cases').click()
  await page.getByTestId('training-scope-learning').check()
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('training-cases')).toHaveText('Casos: aprendendo (1)')
  await expect(page.getByTestId('scramble')).not.toHaveText('', { timeout: 20_000 })
})

test('treino: escolher casos um por um', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('combobox', { name: 'Modalidade' }).click()
  await page.getByRole('option', { name: 'OLL', exact: true }).click()
  await page.getByTestId('training-cases').click()
  await page.getByTestId('training-scope-pick').check()
  await expect(page.getByTestId('training-case')).toHaveCount(57)
  await page.getByTestId('training-case').filter({ hasText: 'OLL 27' }).click()
  await page.getByTestId('training-case').filter({ hasText: 'OLL 26' }).click()
  await expect(page.getByTestId('training-case').filter({ hasText: 'OLL 27' })).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('training-cases')).toHaveText('Casos: 2 escolhidos')
})

test('COLL: treino no timer com casos escolhidos', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('combobox', { name: 'Modalidade' }).click()
  await page.getByRole('option', { name: 'COLL', exact: true }).click()
  await expect(page.getByTestId('training-cases')).toHaveText('Casos: todos')
  await expect(page.getByTestId('scramble')).not.toHaveText('', { timeout: 20_000 })
  await page.getByTestId('training-cases').click()
  await page.getByTestId('training-scope-pick').check()
  await expect(page.getByTestId('training-case')).toHaveCount(40)
  await page.getByTestId('training-case').filter({ hasText: 'AS 1' }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('training-cases')).toHaveText('Casos: 1 escolhido')
})

test('COLL: sem o aviso de giro final (os meios ainda vão para a PLL)', async ({ page }) => {
  await page.goto('./#/learn/coll')
  await page.getByTestId('alg-case').filter({ hasText: 'AS 1' }).click()
  await expect(page.getByTestId('alg-list').locator('li')).toHaveCount(4)
  await expect(page.getByTestId('alg-list')).not.toContainText('No final, gire')
})

test('VHLS: lição e treino no timer', async ({ page }) => {
  await page.goto('./#/learn/vhls')
  await expect(page.getByTestId('alg-group')).toHaveCount(2)
  await page.getByTestId('alg-case').filter({ hasText: 'VHLS 17' }).click()
  await expect(page.getByTestId('alg-dialog').getByRole('heading')).toHaveText('VHLS 17')
  await page.keyboard.press('Escape')

  await page.getByTestId('nav-timer').first().click()
  await page.getByRole('combobox', { name: 'Modalidade' }).click()
  await page.getByRole('option', { name: 'VHLS', exact: true }).click()
  await expect(page.getByTestId('training-cases')).toHaveText('Casos: todos')
  await expect(page.getByTestId('scramble')).not.toHaveText('', { timeout: 20_000 })
})
