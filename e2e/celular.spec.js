import { expect, test } from '@playwright/test'

/**
 * Testes na tela de um iPhone (emulado no Chromium), com toques de verdade
 * enviados pelo protocolo do navegador e o relógio da página controlado.
 */

async function openKubo(page, { inspection = true } = {}) {
  await page.clock.install({ time: new Date('2026-12-09T12:00:00-03:00') })
  await page.clock.pauseAt(new Date('2026-12-09T12:00:01-03:00'))
  await page.goto('./')
  const scramble = page.getByTestId('scramble')
  for (let i = 0; i < 200 && !(await scramble.isVisible()); i++) {
    await page.clock.runFor(50)
    await page.waitForTimeout(25)
  }
  await expect(scramble).toBeVisible()
  if (!inspection) await page.getByRole('switch', { name: 'Inspeção' }).tap()
}

async function touchPoint(page) {
  const box = await page.getByTestId('timer-area').boundingBox()
  return { x: box.x + box.width / 2, y: box.y + 40 }
}

const sessions = new WeakMap()

async function touch(page, type, point) {
  if (!sessions.has(page)) sessions.set(page, await page.context().newCDPSession(page))
  await sessions.get(page).send('Input.dispatchTouchEvent', {
    type,
    touchPoints: type === 'touchEnd' ? [] : [{ x: point.x, y: point.y }],
  })
}

async function holdAndRelease(page, point, ms) {
  await touch(page, 'touchStart', point)
  await page.clock.runFor(ms)
  await touch(page, 'touchEnd', point)
}

const display = (page) => page.getByTestId('timer-display')

test('tocar e segurar 0,3 s começa; tocar em qualquer lugar para', async ({ page }) => {
  await openKubo(page, { inspection: false })
  const point = await touchPoint(page)

  await holdAndRelease(page, point, 150)
  await page.clock.runFor(1000)
  await expect(display(page)).toHaveText('0.00')

  await holdAndRelease(page, point, 300)
  await page.clock.runFor(5000)
  const scrambleBox = await page.getByTestId('scramble').boundingBox()
  await holdAndRelease(page, { x: scrambleBox.x + 10, y: scrambleBox.y + 5 }, 50)
  await expect(display(page)).toHaveText('5.00')
  await expect(page.getByTestId('solve-row')).toHaveCount(1)
})

test('tocar nos botões do último tempo não inicia a inspeção', async ({ page }) => {
  await openKubo(page, { inspection: false })
  const point = await touchPoint(page)
  await holdAndRelease(page, point, 300)
  await page.clock.runFor(8000)
  await holdAndRelease(page, point, 50)
  await expect(display(page)).toHaveText('8.00')

  await page.getByRole('switch', { name: 'Inspeção' }).tap()

  await page.getByRole('button', { name: '+2' }).tap()
  await expect(display(page)).toHaveText('10.00+')

  await page.getByRole('button', { name: 'Apagar último tempo' }).tap()
  await page.getByRole('button', { name: 'Apagar?' }).tap()
  await expect(page.getByTestId('solve-row')).toHaveCount(0)
  await page.clock.runFor(2000)
  await expect(display(page)).toHaveText('0.00')
})

test('o topo cabe na tela, sem rolagem para os lados', async ({ page }) => {
  await openKubo(page)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
  const settings = await page.getByRole('button', { name: 'Opções' }).boundingBox()
  const viewport = page.viewportSize()
  expect(settings.x + settings.width).toBeLessThanOrEqual(viewport.width)
  await expect(page.getByText('Toque para começar a inspeção', { exact: false })).toBeVisible()
})

test('tocar no desenho do embaralhamento amplia e não inicia a inspeção', async ({ page }) => {
  await openKubo(page)
  const preview = page.getByTestId('scramble-preview')
  await expect(preview.locator('twisty-player')).toHaveCount(1)
  const box = await preview.boundingBox()
  await holdAndRelease(page, { x: box.x + box.width / 2, y: box.y + box.height / 2 }, 50)
  await expect(page.getByRole('dialog')).toContainText('Desenho do embaralhamento')
  await expect(display(page)).toHaveText('0.00')
})

test('barra de baixo leva para Aprender e de volta para o timer', async ({ page }) => {
  await openKubo(page)
  const nav = page.getByRole('navigation', { name: 'Páginas' }).last()
  await expect(nav).toBeVisible()
  await nav.getByText('Aprender').tap()
  await expect(page).toHaveURL(/#\/learn$/)
  const heading = page.getByRole('heading', { level: 1 })
  for (let i = 0; i < 40 && !(await heading.isVisible()); i++) {
    await page.clock.runFor(100)
    await page.waitForTimeout(25)
  }
  await expect(heading).toHaveText('Segurando o cubo')
  await page.getByRole('navigation', { name: 'Páginas' }).last().getByText('Timer').tap()
  await expect(page.getByTestId('timer-area')).toBeVisible()
})
