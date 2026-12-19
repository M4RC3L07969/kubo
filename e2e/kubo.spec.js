import path from 'node:path'

import { expect, test } from '@playwright/test'

const FIXTURES = path.join(import.meta.dirname, 'fixtures')

/**
 * O relógio da página é controlado pelo teste (`page.clock`) e fica parado:
 * o tempo só anda quando o teste manda, então "segurar 0,3 s" ou
 * "inspeção de 15,5 s" são exatos.
 */
async function openKubo(page, { inspection = true } = {}) {
  await page.clock.install({ time: new Date('2026-12-09T12:00:00-03:00') })
  await page.clock.pauseAt(new Date('2026-12-09T12:00:01-03:00'))
  await page.goto('./')
  await waitForScramble(page)
  if (!inspection) await page.getByRole('switch', { name: 'Inspeção' }).click()
  await page.locator('main').click({ position: { x: 5, y: 300 } })
}

async function waitForScramble(page) {
  const scramble = page.getByTestId('scramble')
  for (let i = 0; i < 200 && !(await scramble.isVisible()); i++) {
    await page.clock.runFor(50)
    await page.waitForTimeout(25)
  }
  await expect(scramble).toBeVisible()
  return scramble.innerText()
}

const display = (page) => page.getByTestId('timer-display')

async function hold(page, ms) {
  await page.keyboard.down('Space')
  await page.clock.runFor(ms)
}

async function release(page) {
  await page.keyboard.up('Space')
}

async function tap(page) {
  await page.keyboard.down('Space')
  await page.keyboard.up('Space')
}

/** Faz uma resolução sem inspeção que dura exatamente `ms`. */
async function solve(page, ms) {
  await hold(page, 300)
  await release(page)
  await page.clock.runFor(ms)
  await tap(page)
}

test.describe('segurar para começar', () => {
  test('soltar antes de 0,3 s não inicia', async ({ page }) => {
    await openKubo(page, { inspection: false })
    await hold(page, 200)
    await expect(display(page)).toHaveClass(/text-timer-hold/)
    await release(page)
    await page.clock.runFor(1000)
    await expect(display(page)).toHaveText('0.00')
    await expect(page.getByTestId('solve-row')).toHaveCount(0)
  })

  test('segurar 0,3 s fica verde, soltar começa e apertar para', async ({ page }) => {
    await openKubo(page, { inspection: false })
    await hold(page, 300)
    await expect(display(page)).toHaveClass(/text-timer-ready/)
    await release(page)
    await page.clock.runFor(12_345)
    await tap(page)
    await expect(display(page)).toHaveText('12.34')
    await expect(page.getByTestId('solve-row')).toHaveCount(1)
  })

  test('tempo de segurar maior nas Opções', async ({ page }) => {
    await openKubo(page, { inspection: false })
    await page.getByRole('button', { name: 'Opções' }).click()
    await page.getByRole('combobox', { name: 'Segurar para começar' }).click()
    await page.getByRole('option', { name: '0,55 s (como o Stackmat)' }).click()
    await expect(page.getByRole('listbox')).toHaveCount(0)
    await expect(page.getByRole('dialog')).toContainText('Segurar a barra por 0,55 s')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('button', { name: 'Opções' })).toBeVisible()
    await expect(page.getByText('Segure espaço 0,55 s')).toBeVisible()

    await hold(page, 400)
    await expect(display(page)).toHaveClass(/text-timer-hold/)
    await page.clock.runFor(200)
    await expect(display(page)).toHaveClass(/text-timer-ready/)
    await release(page)
    await page.clock.runFor(5000)
    await tap(page)
    await expect(display(page)).toHaveText('5.00')
  })

  test('Esc durante a resolução registra DNF', async ({ page }) => {
    await openKubo(page, { inspection: false })
    await hold(page, 300)
    await release(page)
    await page.clock.runFor(4000)
    await page.keyboard.press('Escape')
    await expect(display(page)).toHaveText('DNF')
  })
})

test.describe('inspeção da WCA', () => {
  async function startInspection(page) {
    await hold(page, 100)
    await release(page)
  }

  async function startSolveAfter(page, inspectionMs) {
    await startInspection(page)
    await page.clock.runFor(inspectionMs - 300)
    await hold(page, 300)
    await release(page)
  }

  test('conta 0 → 15 e avisa aos 8 s e aos 12 s', async ({ page }) => {
    await openKubo(page)
    await startInspection(page)
    await page.clock.runFor(3100)
    await expect(display(page)).toHaveText('3')
    await page.clock.runFor(5000)
    await expect(page.getByText('8 s!')).toBeVisible()
    await page.clock.runFor(4000)
    await expect(page.getByText('12 s!')).toBeVisible()
  })

  test('segurar durante a inspeção fica amarelo e depois verde', async ({ page }) => {
    await openKubo(page)
    await startInspection(page)
    await page.clock.runFor(2000)
    await hold(page, 100)
    await expect(display(page)).toHaveClass(/text-timer-inspect-hold/)
    await page.clock.runFor(200)
    await expect(display(page)).toHaveClass(/text-timer-ready/)
  })

  test('soltar antes de 0,1 s não começa a inspeção', async ({ page }) => {
    await openKubo(page)
    await hold(page, 50)
    await expect(display(page)).toHaveClass(/text-timer-hold/)
    await release(page)
    await page.clock.runFor(3000)
    await expect(display(page)).toHaveText('0.00')
    await hold(page, 100)
    await expect(display(page)).toHaveClass(/text-timer-ready/)
    await release(page)
    await page.clock.runFor(3100)
    await expect(display(page)).toHaveText('3')
  })

  test('botão Cancelar inspeção volta ao início sem registrar nada', async ({ page }) => {
    await openKubo(page)
    await expect(page.getByTestId('cancel-inspection')).toHaveCount(0)
    await startInspection(page)
    await page.clock.runFor(4000)
    await page.getByTestId('cancel-inspection').click()
    await expect(page.getByTestId('cancel-inspection')).toHaveCount(0)
    await page.clock.runFor(20_000)
    await expect(display(page)).toHaveText('0.00')
    await expect(page.getByTestId('solve-row')).toHaveCount(0)

    await startInspection(page)
    await page.clock.runFor(2100)
    await expect(display(page)).toHaveText('2')
  })

  test('começar antes de 15 s não tem penalidade', async ({ page }) => {
    await openKubo(page)
    await startSolveAfter(page, 14_000)
    await page.clock.runFor(5000)
    await tap(page)
    await expect(display(page)).toHaveText('5.00')
  })

  test('começar entre 15 s e 17 s soma +2', async ({ page }) => {
    await openKubo(page)
    await startSolveAfter(page, 15_500)
    await page.clock.runFor(5000)
    await tap(page)
    await expect(display(page)).toHaveText('7.00+')
  })

  test('começar depois de 17 s é DNF', async ({ page }) => {
    await openKubo(page)
    await startSolveAfter(page, 17_200)
    await page.clock.runFor(5000)
    await tap(page)
    await expect(display(page)).toHaveText('DNF')
  })
})

test('anterior / próximo embaralhamento', async ({ page }) => {
  await openKubo(page, { inspection: false })
  const first = await page.getByTestId('scramble').innerText()
  await solve(page, 1000)
  await expect(page.getByTestId('scramble')).not.toHaveText(first)
  const second = await page.getByTestId('scramble').innerText()

  await page.getByRole('button', { name: 'Embaralhamento anterior' }).click()
  await expect(page.getByTestId('scramble')).toHaveText(first)
  await page.getByRole('button', { name: 'Próximo embaralhamento' }).click()
  await expect(page.getByTestId('scramble')).toHaveText(second)
})

test('trocar de modalidade gera o embaralhamento dela e BLD desliga a inspeção', async ({ page }) => {
  await openKubo(page)
  const inspection = page.getByRole('switch', { name: 'Inspeção' })
  await expect(inspection).toBeChecked()

  await page.getByRole('combobox', { name: 'Modalidade' }).click()
  await expect(page.getByRole('group', { name: 'Às cegas' })).toBeVisible()
  await expect(page.getByRole('option', { name: 'FTO' })).toBeVisible()
  await page.getByRole('option', { name: 'Megaminx' }).click()
  await expect(page.getByTestId('scramble')).toContainText('++')
  await expect(page.getByRole('combobox', { name: 'Sessão' })).toContainText('Megaminx')

  await page.getByRole('combobox', { name: 'Modalidade' }).click()
  await page.getByRole('option', { name: '3BLD' }).click()
  await expect(inspection).not.toBeChecked()
  await expect(page.getByTestId('scramble')).toContainText('w')

  await page.getByRole('combobox', { name: 'Modalidade' }).click()
  await page.getByRole('option', { name: 'Square-1' }).click()
  await expect(inspection).toBeChecked()
  await expect(page.getByTestId('scramble')).toContainText('/')
})

test('desenho do embaralhamento aparece, amplia e some nas opções', async ({ page }) => {
  await openKubo(page, { inspection: false })
  const preview = page.getByTestId('scramble-preview')
  await expect(preview.locator('twisty-player')).toHaveCount(1)

  await preview.click()
  await expect(page.getByRole('dialog')).toContainText('Desenho do embaralhamento')
  await expect(page.getByRole('dialog').locator('twisty-player')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await hold(page, 300)
  await release(page)
  await expect(preview).toBeDisabled()
  await page.clock.runFor(1000)
  await tap(page)
  await expect(preview).toBeEnabled()

  await page.getByRole('button', { name: 'Opções' }).click()
  await page.getByRole('combobox', { name: 'Desenho do embaralhamento' }).click()
  await page.getByRole('option', { name: 'Esconder' }).click()
  await page.keyboard.press('Escape')
  await expect(preview).toHaveCount(0)
})

test('gráfico mostra a evolução e a distribuição dos tempos', async ({ page }) => {
  await openKubo(page, { inspection: false })
  for (const ms of [12_000, 10_000, 14_000, 13_000, 15_000, 11_500]) await solve(page, ms)

  await page.getByTestId('open-chart').click()
  const dialog = page.getByTestId('chart-dialog')
  await expect(dialog).toContainText('resoluções 1–6')
  const chart = dialog.getByTestId('progress-chart')
  await expect(chart.locator('svg')).toBeVisible()

  const box = await chart.boundingBox()
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await expect(page.getByTestId('chart-tooltip')).toContainText('tempo')

  await dialog.getByRole('tab', { name: 'Distribuição' }).click()
  const table = dialog.getByTestId('distribution-table')
  await expect(table.locator('tbody tr')).toHaveCount(6)
  await expect(table).toContainText('abaixo de 13 s')
  await expect(table).toContainText('50%')
})

test('treinos de 3x3 geram o embaralhamento do treino e começam sem inspeção', async ({ page }) => {
  await openKubo(page)
  await page.getByRole('combobox', { name: 'Modalidade' }).click()
  await expect(page.getByRole('group', { name: 'Treinos de 3x3 (não oficiais)' })).toBeVisible()
  const before = await page.getByTestId('scramble').innerText()
  await page.getByRole('option', { name: 'PLL' }).click()

  await expect(page.getByRole('switch', { name: 'Inspeção' })).not.toBeChecked()
  await expect(page.getByRole('combobox', { name: 'Sessão' })).toContainText('PLL')
  for (let i = 0; i < 200 && (await page.getByTestId('scramble').innerText()) === before; i++) {
    await page.clock.runFor(50)
    await page.waitForTimeout(25)
  }
  await expect(page.getByTestId('scramble')).not.toHaveText(before)
  await expect(page.getByTestId('scramble-preview').locator('twisty-player')).toHaveCount(1)
})

test('rodapé: café com Pix (QR Code e código para copiar)', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await openKubo(page)
  await page.getByTestId('open-donate').click()
  const dialog = page.getByTestId('donate-dialog')
  await expect(dialog.getByRole('img', { name: 'QR Code do Pix' })).toBeVisible()
  await dialog.getByTestId('copy-pix-code').click()
  const code = await page.evaluate(() => navigator.clipboard.readText())
  expect(code).toMatch(/^000201/)
  expect(code).toContain('970c7129-e32a-42ab-a906-ea62cdaa0ef7')
  expect(code).toMatch(/6304[0-9A-F]{4}$/)
  await expect(dialog.getByRole('link', { name: 'Doar pelo Ko-fi' })).toHaveAttribute('href', 'https://ko-fi.com/marcelomaia')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('link', { name: 'código no GitHub' })).toHaveAttribute('href', 'https://github.com/M4RC3L07969/kubo')
})

test('recordes aparecem em vermelho na lista', async ({ page }) => {
  await openKubo(page, { inspection: false })
  for (const ms of [10_000, 9000, 11_000]) await solve(page, ms)

  const rows = page.getByTestId('solve-row')
  await expect(rows).toHaveCount(3)
  const singleCell = (row) => rows.nth(row).locator('td').nth(1).locator('span')
  await expect(singleCell(0)).toHaveText('11.00')
  await expect(singleCell(0)).not.toHaveAttribute('data-record')
  await expect(singleCell(1)).toHaveAttribute('data-record', 'true')
  await expect(singleCell(2)).toHaveAttribute('data-record', 'true')
})

test('abrir uma média mostra os tempos e copia o texto', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await openKubo(page, { inspection: false })
  for (const ms of [12_000, 10_000, 14_000, 13_000, 15_000]) await solve(page, ms)

  await page.getByTestId('stat-current-ao5').click()
  const dialog = page.getByTestId('average-dialog')
  await expect(dialog).toContainText('ao5: 13.00')
  await expect(dialog).toContainText('resoluções 1–5')
  await expect(dialog.getByTestId('average-item')).toHaveCount(5)
  await expect(dialog.locator('[data-trimmed="true"]')).toHaveCount(2)
  await expect(dialog.getByTestId('average-item').nth(1)).toContainText('(10.00)')

  await dialog.getByTestId('copy-average').click()
  await expect(dialog.getByTestId('copy-average')).toContainText('Copiado!')
  const text = await page.evaluate(() => navigator.clipboard.readText())
  expect(text).toContain('ao5 de 3x3: 13.00 (σ = 0.82)')
  expect(text).toContain('5. (15.00)')

  await dialog.getByTestId('average-item').nth(0).click()
  await expect(page.getByRole('dialog')).toContainText('Resolução 1')
  await page.keyboard.press('Escape')

  await page.getByTestId('stat-best-single').click()
  await expect(page.getByRole('dialog')).toContainText('Resolução 2')
})

test('mudar a penalidade do último tempo', async ({ page }) => {
  await openKubo(page, { inspection: false })
  await solve(page, 8000)
  await page.getByRole('button', { name: '+2' }).click()
  await expect(display(page)).toHaveText('10.00+')
  await page.getByRole('button', { name: 'DNF' }).click()
  await expect(display(page)).toHaveText('DNF')
})

test('importar do csTimer', async ({ page }) => {
  await openKubo(page)
  await page.getByRole('button', { name: 'Opções' }).click()
  await page.getByTestId('cstimer-file').setInputFiles(path.join(FIXTURES, 'cstimer-exemplo.txt'))

  const preview = page.getByTestId('cstimer-preview')
  await expect(preview).toContainText('Treino (csTimer)')
  await expect(preview).toContainText('5 tempos')
  await expect(preview).toContainText('Ficaram de fora')
  await page.getByRole('button', { name: 'Importar 1 sessão' }).click()
  await expect(page.getByText('Importado: 1 sessão com 5 tempos.')).toBeVisible()

  await page.getByTestId('cstimer-file').setInputFiles(path.join(FIXTURES, 'cstimer-exemplo.txt'))
  await expect(preview).toContainText('já importada')
  await expect(page.getByRole('button', { name: 'Importar 0 sessão' })).toBeDisabled()

  await page.keyboard.press('Escape')
  await expect(page.getByRole('combobox', { name: 'Sessão' })).toContainText('Treino (csTimer)')
  await expect(page.getByTestId('solve-row')).toHaveCount(5)
  await expect(page.getByText('ao5: 12.67')).toBeVisible()
})

test('exportar e importar backup JSON', async ({ page }, testInfo) => {
  await openKubo(page, { inspection: false })
  await solve(page, 6789)

  await page.getByRole('button', { name: 'Opções' }).click()
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Exportar JSON' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toMatch(/^kubo-backup-\d{4}-\d{2}-\d{2}\.json$/)
  const backupPath = testInfo.outputPath('backup.json')
  await download.saveAs(backupPath)

  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await waitForScramble(page)
  await expect(page.getByTestId('solve-row')).toHaveCount(0)

  await page.getByRole('button', { name: 'Opções' }).click()
  await page.getByTestId('backup-file').setInputFiles(backupPath)
  await page.getByRole('button', { name: 'Substituir' }).click()
  await expect(page.getByTestId('solve-row')).toHaveCount(1)
  await expect(display(page)).toHaveText('6.78')
})

test('os tempos continuam depois de recarregar a página', async ({ page }) => {
  await openKubo(page, { inspection: false })
  await solve(page, 4321)
  await page.reload()
  await waitForScramble(page)
  await expect(page.getByTestId('solve-row')).toHaveCount(1)
  await expect(display(page)).toHaveText('4.32')
})

test('não deixa criar nem renomear sessão com nome repetido', async ({ page }) => {
  await openKubo(page)
  await page.getByRole('button', { name: 'Nova sessão' }).click()
  const nameInput = page.getByLabel('Nome')
  await expect(nameInput).toHaveValue('Sessão 2')
  await nameInput.fill('  sessão 1 ')
  await expect(page.getByText('Já existe uma sessão com esse nome.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Criar' })).toBeDisabled()

  await nameInput.fill('Treino OH')
  await page.getByRole('button', { name: 'Criar' }).click()
  await expect(page.getByRole('combobox', { name: 'Sessão' })).toContainText('Treino OH')

  await page.getByRole('button', { name: 'Editar sessão' }).click()
  await page.getByLabel('Nome').fill('Sessão 1')
  await expect(page.getByRole('button', { name: 'Salvar' })).toBeDisabled()
})

async function chooseTimerInput(page, option) {
  await page.getByRole('button', { name: 'Opções' }).click()
  await page.getByRole('combobox', { name: 'Entrada do tempo' }).click()
  await page.getByRole('option', { name: option }).click()
  await expect(page.getByRole('listbox')).toHaveCount(0)
  await expect(page.getByRole('combobox', { name: 'Entrada do tempo' })).toContainText(option)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Opções' })).toBeVisible()
}

test('digitar o tempo salva a resolução e troca o embaralhamento', async ({ page }) => {
  await openKubo(page)
  await chooseTimerInput(page, 'Digitar o tempo')
  await expect(page.getByRole('switch', { name: 'Inspeção' })).toHaveCount(0)

  const scramble = page.getByTestId('scramble')
  const before = await scramble.textContent()
  const input = page.getByTestId('typed-time')

  await input.fill('12,3x')
  await input.press('Enter')
  await expect(page.getByTestId('typed-time-help')).toContainText('Não entendi')

  await input.fill('1234')
  await input.press('Enter')
  await expect(page.getByTestId('solve-row').first()).toContainText('12.34')
  await expect(input).toHaveValue('')
  await expect(scramble).not.toHaveText(before)

  await page.keyboard.press('Space')
  await page.clock.runFor(500)
  await expect(page.getByTestId('timer-display')).not.toContainText('0.50')

  await input.fill('1:02.5+')
  await input.press('Enter')
  await expect(page.getByTestId('solve-row').first()).toContainText('1:04.50+')
})

test('timer com fio e GAN mostram o painel de conexão', async ({ page }) => {
  await openKubo(page)
  await chooseTimerInput(page, 'Timer com fio')
  await expect(page.getByTestId('external-status')).toContainText('entrada de microfone')
  await expect(page.getByTestId('external-connect')).toBeVisible()

  await chooseTimerInput(page, 'GAN (Bluetooth)')
  await expect(page.getByTestId('external-connect')).toContainText('GAN')

  await chooseTimerInput(page, 'Timer do kubo')
  await expect(page.getByRole('switch', { name: 'Inspeção' })).toBeVisible()
})
