import { expect, test } from '@playwright/test'

// Las notas del archivo, debajo de la destacada
const ARCHIVO = 'main div.md\\:grid > article img'

// Archivo de Noticias en el celular: la misma nota chica del Inicio (11/12/2026), con la foto de 136 px de ancho a
// la derecha, tan alta como el texto y de 96 px como mínimo
test('en el celular, las fotos del archivo son de 136 px de ancho y 96 como mínimo', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/noticias')
  const foto = page.locator(ARCHIVO).first()
  await expect(foto).toBeVisible()
  const caja = (await foto.boundingBox())!
  expect(Math.round(caja.width)).toBe(136)
  expect(Math.round(caja.height)).toBeGreaterThanOrEqual(96)
})

test('en web siguen siendo 16:9 arriba de cada nota', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/noticias')
  const caja = (await page.locator(ARCHIVO).first().boundingBox())!
  expect(caja.width / caja.height).toBeCloseTo(16 / 9, 1)
})
