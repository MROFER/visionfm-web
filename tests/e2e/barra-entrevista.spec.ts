import { expect, test, type Page } from '@playwright/test'

import { silencioMp3 } from '../../src/seed/imagenes'

// La barra de abajo de las entrevistas (14/12/2026): se cierra con la cruz y, en web, no se ve mientras
// está en pantalla el reproductor grande de la misma entrevista. En el celular no hay reproductor grande:
// la página tiene una tarjeta con el play y la barra se ve en cuanto algo suena.
async function audioDeMentira(page: Page) {
  const audio = silencioMp3(120)
  await page.route('**/api/entrevistas/**/audio*', (route) =>
    route.fulfill({ status: 200, contentType: 'audio/mpeg', body: audio }),
  )
}

for (const [nombre, ancho] of [
  ['web', 1280],
  ['celular', 390],
] as const) {
  test(`${nombre}: la barra aparece cuando corresponde, y la cruz la saca`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: ancho, height: 800 })
    await audioDeMentira(page)
    await page.goto('/radio/entrevistas')
    await page.goto((await page.locator('ol li a').first().getAttribute('href'))!)

    await page
      .getByRole('button', { name: /^Escuchar la entrevista a / })
      .locator('visible=true')
      .first()
      .click()
    const seccion = page
      .locator('section[aria-label="Reproductor de entrevistas"]')
      .locator('visible=true')
    if (nombre === 'web') {
      // Arriba de todo se ve el reproductor grande: la barra está corrida
      await expect(seccion).toHaveAttribute('inert', '')
      await expect(seccion).toHaveCSS('opacity', '0')
      // Al bajar, el grande sale de pantalla y aparece la barra
      await page.mouse.wheel(0, 2000)
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    } else {
      // En el celular, el play de la tarjeta queda en pausa (negro) y la barra se ve enseguida
      await expect(
        page.getByRole('button', { name: /^Pausar la entrevista a / }).locator('visible=true').first(),
      ).toHaveAttribute('aria-pressed', 'true')
    }
    await expect(seccion).not.toHaveAttribute('inert', '')
    await expect(seccion).toHaveCSS('opacity', '1')

    // La tapa naranja lleva la pausa; en web, además, −15 s, velocidad y +15 s
    await expect(seccion.getByRole('button', { name: 'Pausar la entrevista' })).toBeVisible()
    await expect(seccion.getByRole('button', { name: 'Adelantar 15 segundos' })).toHaveCount(
      nombre === 'web' ? 1 : 0,
    )

    await seccion.getByRole('button', { name: 'Cerrar el reproductor' }).click()
    await expect(page.locator('section[aria-label="Reproductor de entrevistas"]')).toHaveCount(0)
    expect(await page.evaluate(() => document.querySelector('audio')!.paused)).toBe(true)
  })
}
