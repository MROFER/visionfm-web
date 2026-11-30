import { expect, test } from '@playwright/test'

// Menú del celular: cuatro accesos directos y solo Institucional se despliega con "+".
test('el menú del celular va directo a cada página y solo Institucional se despliega', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Menú' }).click()
  const menu = page.locator('#menu-movil')

  for (const [nombre, href] of [
    ['Noticias', '/noticias'],
    ['Programación', '/radio/programacion'],
    ['Entrevistas', '/radio/entrevistas'],
    ['Cinevisión', '/cinevision'],
  ]) {
    await expect(menu.getByRole('link', { name: nombre, exact: true })).toHaveAttribute(
      'href',
      href,
    )
  }
  await expect(menu.getByRole('button')).toHaveText([/Institucional/])

  await menu.getByRole('button', { name: /Institucional/ }).click()
  await expect(menu.getByRole('link', { name: 'Contacto' })).toHaveAttribute(
    'href',
    '/institucional/contacto',
  )

  await menu.getByRole('link', { name: 'Programación', exact: true }).click()
  await expect(page).toHaveURL(/\/radio\/programacion$/)
  await expect(menu).toBeHidden()
})

// En el celular el encabezado no lleva la línea de abajo en ninguna página (29/11/2026). Fuera del Inicio,
// al bajar toma una sombra suave en su lugar
test('en el celular, el encabezado de Cinevisión no lleva la línea y al bajar toma sombra', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/cinevision')
  const header = page.locator('header').first()
  const estilo = () =>
    header.evaluate((h) => {
      const c = getComputedStyle(h)
      return { borde: c.borderBottomColor, sombra: c.boxShadow }
    })
  expect(await estilo()).toEqual({ borde: 'rgba(0, 0, 0, 0)', sombra: 'none' })
  await page.mouse.wheel(0, 600)
  await expect.poll(async () => (await estilo()).sombra).not.toBe('none')
  expect((await estilo()).borde).toBe('rgba(0, 0, 0, 0)')
})

test('en web, el encabezado sigue con la línea de abajo', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/cinevision')
  const borde = await page
    .locator('header')
    .first()
    .evaluate((h) => getComputedStyle(h).borderBottomColor)
  expect(borde).not.toBe('rgba(0, 0, 0, 0)')
})
