import { expect, test, type Page } from '@playwright/test'

// El Equipo (17/12/2026): una sola grilla de tarjetas blancas, en el orden de las áreas de la página de la radio,
// con el área arriba del nombre. Al tocar una tarjeta se abre la ficha de esa persona.
const tarjetas = (page: Page) => page.locator('#equipo').getByRole('button', { name: /Ver ficha/ })

test('el equipo va en una grilla, en el orden de las áreas de la radio', async ({ page }) => {
  await page.goto('/institucional/equipo')
  await expect(page.locator('#equipo h3')).toHaveCount(0)
  await expect(tarjetas(page)).toHaveText([
    /Producción general · ConducciónMartín Sosa/,
    /DirecciónLaura Benítez/,
    /ConducciónCarolina Píriz/,
    /ConducciónDiego Olivera/,
    /ConducciónValeria Méndez/,
    /Equipo técnicoGonzalo Ríos/,
    /ColumnistasAndrés Cabrera/,
    /ColumnistasSofía Duarte/,
  ])
})

// Quien tiene un puesto y además conduce va una sola vez, en su primera área, con las dos
test('quien además conduce tiene una sola tarjeta, con su puesto y su programa', async ({
  page,
}) => {
  await page.goto('/institucional/equipo')
  const martin = tarjetas(page).filter({ hasText: 'Martín Sosa' })
  await expect(martin).toHaveCount(1)
  await expect(martin).toContainText('Producción general · Folklore de mujer')
})

test('los columnistas dicen qué día salen o si es una vez al mes', async ({ page }) => {
  await page.goto('/institucional/equipo')
  await expect(tarjetas(page).filter({ hasText: 'Andrés Cabrera' })).toContainText(
    'Columnista de economía · los martes',
  )
  await expect(tarjetas(page).filter({ hasText: 'Sofía Duarte' })).toContainText(
    'Columnista de cultura · una vez al mes',
  )
})

test('la ficha muestra la biografía, el programa y la frase, y se cierra con Escape', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/institucional/equipo')
  await tarjetas(page).filter({ hasText: 'Martín Sosa' }).click()
  const ficha = page.getByRole('dialog', { name: 'Martín Sosa' })
  await expect(ficha).toBeVisible()
  await expect(ficha).toContainText('Arma la programación de la radio')
  await expect(ficha.getByRole('link', { name: 'Conduce Folklore de mujer' })).toHaveAttribute(
    'href',
    '/radio/programacion',
  )
  await expect(ficha.locator('blockquote')).toHaveText('«La radio se hace entre todos.»')
  await page.keyboard.press('Escape')
  await expect(ficha).toBeHidden()

  // Sin biografía, la ficha lo dice; la cruz también la cierra
  await tarjetas(page).filter({ hasText: 'Laura Benítez' }).click()
  const laura = page.getByRole('dialog', { name: 'Laura Benítez' })
  await expect(laura).toContainText('Pronto vamos a sumar su historia.')
  await laura.getByRole('button', { name: 'Cerrar la ficha' }).click()
  await expect(laura).toBeHidden()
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
