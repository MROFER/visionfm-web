import { expect, test } from '@playwright/test'

// El panel del hero del Inicio flota con una sola animación (30/11/2026). Cuando la sombra también latía,
// las dos juntas hacían recalcular la página en cada cuadro y, con la radio sonando, trababan en el
// celular el deslizar de costado de las secciones de Noticias.
test('en el celular, el panel del hero flota sin que la sombra lata', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const panel = page.locator('.flotante-claro')
  await expect(panel).toHaveCSS('animation-name', 'flotar-claro')
  const sombra = await panel.evaluate((e) => {
    const cs = getComputedStyle(e, '::after')
    return { animacion: cs.animationName, opacidad: cs.opacity, sombra: cs.boxShadow }
  })
  expect(sombra.animacion).toBe('none')
  expect(Number(sombra.opacidad)).toBeGreaterThan(0)
  expect(sombra.sombra).not.toBe('none')
})
