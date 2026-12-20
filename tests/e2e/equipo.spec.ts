import { expect, test, type Page } from '@playwright/test'

// El Equipo (17/12/2026): una sola grilla de tarjetas blancas, en el orden de las áreas de la página de la radio,
// con el área arriba del nombre. Al tocar una tarjeta se abre la ficha de esa persona.
const tarjetas = (page: Page) => page.locator('#equipo').getByRole('button', { name: /Ver ficha/ })

test('el equipo va en una grilla, en el orden de las áreas de la radio', async ({ page }) => {
  await page.goto('/institucional/equipo')
  await expect(page.locator('#equipo h3')).toHaveCount(0)
  await expect(tarjetas(page)).toHaveText([
    /Producción general · ConducciónIdilia Rodríguez/,
    /DirecciónAntonella Sburlati/,
    /DirecciónGermán Sburlatti/,
    /ConducciónLeandro Cavil/,
    /ConducciónLuper Orellano/,
    /ConducciónMariana Ferreyra/,
    /ConducciónMeylin Cóceres/,
    /ConducciónAntonio Albarracín/,
    /ConducciónRoberto «Titi» Medina/,
    /ConducciónPaolo Piazzoli/,
    /ConducciónMatías Miñán/,
    /ConducciónEnrique Machado/,
    /ConducciónNicolás Umpierrez/,
    /Equipo técnicoMarisa Arias Portela/,
    /Equipo técnicoFabián Villalba/,
    /Equipo técnicoLucía Gezn/,
    /ColumnistasDemir Pereyra/,
    /ColumnistasAna Nela Portela/,
    /ColumnistasAna Fumon/,
    /ColumnistasMoira Secco/,
    /ColumnistasAdriana Tiscornia y Laura Cruz/,
    /ColumnistasDaniela Calcagno/,
    /ColumnistasCarlos Sobrino/,
  ])
})

// Quien tiene un puesto y además conduce va una sola vez, en su primera área, con las dos
test('quien además conduce tiene una sola tarjeta, con su puesto y su programa', async ({
  page,
}) => {
  await page.goto('/institucional/equipo')
  const idilia = tarjetas(page).filter({ hasText: 'Idilia Rodríguez' })
  await expect(idilia).toHaveCount(1)
  await expect(idilia).toContainText('Producción general · Divas y Visión temprana')
})

test('los columnistas dicen qué día salen o si es una vez al mes', async ({ page }) => {
  await page.goto('/institucional/equipo')
  await expect(tarjetas(page).filter({ hasText: 'Demir Pereyra' })).toContainText(
    'Periodista corresponsal · los martes',
  )
  await expect(tarjetas(page).filter({ hasText: 'Moira Secco' })).toContainText(
    'Columna de arte y tarot · una vez al mes',
  )
})

test('la ficha muestra la biografía, el programa y la frase, y se cierra con Escape', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/institucional/equipo')
  await tarjetas(page).filter({ hasText: 'Idilia Rodríguez' }).click()
  const ficha = page.getByRole('dialog', { name: 'Idilia Rodríguez' })
  await expect(ficha).toBeVisible()
  await expect(ficha).toContainText('crea la grilla de programación')
  await expect(ficha.getByRole('link', { name: 'Conduce Visión temprana' })).toHaveAttribute(
    'href',
    '/radio/programacion',
  )
  await expect(ficha.locator('blockquote')).toHaveText('«¡Gracias por estar del otro lado!»')
  await page.keyboard.press('Escape')
  await expect(ficha).toBeHidden()

  // Sin biografía, la ficha lo dice; la cruz también la cierra
  await tarjetas(page).filter({ hasText: 'Enrique Machado' }).click()
  const enrique = page.getByRole('dialog', { name: 'Enrique Machado' })
  await expect(enrique).toContainText('Pronto vamos a sumar su historia.')
  await enrique.getByRole('button', { name: 'Cerrar la ficha' }).click()
  await expect(enrique).toBeHidden()
})

test('en web van de a cuatro por fila, todas del mismo ancho', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/institucional/equipo')
  const cajas = await page
    .locator('#equipo li')
    .evaluateAll((lis) => lis.map((li) => li.getBoundingClientRect().toJSON()))
  expect(cajas.length).toBeGreaterThan(4)
  for (const c of cajas) expect(c.width).toBeCloseTo(292, 0)
  expect(new Set(cajas.slice(0, 4).map((c) => c.top)).size).toBe(1)
  expect(cajas[4].top).toBeGreaterThan(cajas[0].bottom)
})

test('en el celular van de a dos', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/institucional/equipo')
  const [a, b, c] = await page
    .locator('#equipo li')
    .evaluateAll((lis) => lis.map((li) => li.getBoundingClientRect().toJSON()))
  // Dos por fila en los 358 px del contenido, con 12 px entre las dos
  expect(a.width).toBeCloseTo(173, 0)
  expect(b.top).toBe(a.top)
  expect(b.left).toBeGreaterThan(a.right)
  expect(c.top).toBeGreaterThan(a.bottom)
})

// 19/12/2026: en el celular la ficha también es una ventana emergente, centrada, y no una hoja pegada abajo
test('en el celular la ficha se abre centrada, con aire a los costados', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/institucional/equipo')
  await tarjetas(page).filter({ hasText: 'Enrique Machado' }).click()
  const caja = await page.getByRole('dialog', { name: 'Enrique Machado' }).boundingBox()
  expect(caja!.width).toBeCloseTo(358, 0)
  expect(caja!.x).toBeCloseTo(16, 0)
  // Tanto aire arriba como abajo: no queda pegada al borde de abajo
  expect(Math.abs(caja!.y - (844 - caja!.y - caja!.height))).toBeLessThan(2)
})
