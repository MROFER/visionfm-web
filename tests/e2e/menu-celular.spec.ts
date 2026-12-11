import { expect, test } from '@playwright/test'

// Menú del celular: todos van directo a su página, sin desplegar. Institucional también (4/12/2026)
test('el menú del celular va directo a cada página, Institucional incluido', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Menú' }).click()
  const menu = page.locator('#menu-movil')

  for (const [nombre, href] of [
    ['Noticias', '/noticias'],
    ['Programación', '/radio/programacion'],
    ['Entrevistas', '/radio/entrevistas'],
    ['Cinevisión', '/cinevision'],
    ['Institucional', '/institucional'],
  ]) {
    await expect(menu.getByRole('link', { name: nombre, exact: true })).toHaveAttribute(
      'href',
      href,
    )
  }
  await expect(menu.getByRole('button')).toHaveCount(0)
  await expect(menu.getByRole('link', { name: 'Contacto' })).toHaveCount(0)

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
      return { borde: c.borderBottomWidth, sombra: c.boxShadow }
    })
  expect(await estilo()).toEqual({ borde: '0px', sombra: 'none' })
  await page.mouse.wheel(0, 600)
  await expect.poll(async () => (await estilo()).sombra).not.toBe('none')
  expect((await estilo()).borde).toBe('0px')
})

// En web tampoco va la línea (11/12/2026): al bajar, el último píxel se vuelve vidrio con la sombra suave, como
// en la tablet
test('en web, el encabezado no lleva la línea y al bajar toma el vidrio con la sombra', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/cinevision')
  const header = page.locator('header').first()
  expect(await header.evaluate((h) => getComputedStyle(h).borderBottomWidth)).toBe('0px')
  const vidrio = header.locator('xpath=preceding-sibling::div[contains(@class,"backdrop-blur")]')
  await expect(vidrio).toHaveCSS('opacity', '0')
  await page.mouse.wheel(0, 600)
  await expect(vidrio).toHaveCSS('opacity', '1')
})
