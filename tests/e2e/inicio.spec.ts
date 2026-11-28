import { expect, test } from '@playwright/test'

// En web, a la derecha del título de Cinevisión va solo "Cartelera completa" (7/11/2026)
test('en web, el cine del Inicio no repite «Cartelera del … al …» arriba del botón', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const cine = page.locator('section#cine')
  await expect(cine.getByRole('link', { name: 'Cartelera completa' }).first()).toBeVisible()
  await expect(cine.getByText(/^Cartelera del /)).toHaveCount(0)
})

// El nombre de cada entrevista del Inicio lleva a su página, no al archivo (8/11/2026)
test('en el Inicio, el nombre de cada entrevista lleva a su página', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const enlace = page.locator('section#radio ol li a').first()
  const href = await enlace.getAttribute('href')
  expect(href).toMatch(/^\/radio\/entrevistas\/[a-z0-9-]+$/)
  await enlace.click()
  await expect(page).toHaveURL(new RegExp(`${href}$`))
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

// En el celular, las noticias chicas del Inicio usan la foto 4:3 de la sección Noticias y "Todas las
// entrevistas" es el mismo botón oscuro que "Todas las noticias" (8/11/2026)
test('en el celular, las noticias chicas van en 128×96 y Todas las entrevistas es un botón', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const fotos = page.locator('article a[tabindex="-1"] > *').filter({ visible: true })
  const cajas = await fotos.evaluateAll((els) =>
    els.slice(1).map((e) => e.getBoundingClientRect().toJSON()),
  )
  expect(cajas.length).toBeGreaterThan(0)
  for (const c of cajas.slice(0, 4)) {
    expect(c.width).toBe(128)
    expect(c.height).toBe(96)
  }
  const fondo = (nombre: RegExp) =>
    page
      .getByRole('link', { name: nombre })
      .filter({ visible: true })
      .evaluate((a) => getComputedStyle(a).backgroundColor)
  expect(await fondo(/^Todas las entrevistas/)).toBe(await fondo(/^Todas las noticias/))
})

// El dibujo del hero se mueve con el video lento, el de web o el chico del celular, y nunca con "reducir
// movimiento": ahí queda la imagen quieta (28/11/2026)
for (const [ancho, movimiento, web, celular] of [
  [1529, 'no-preference', 1, 0],
  [1529, 'reduce', 0, 0],
  [390, 'no-preference', 0, 1],
  [390, 'reduce', 0, 0],
] as const) {
  test(`el video del Anglo, a ${ancho} px con movimiento ${movimiento}`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 800 })
    await page.emulateMedia({ reducedMotion: movimiento })
    await page.goto('/')
    await expect(page.locator('section[aria-label="Visión FM 96.5"] img').first()).toBeAttached()
    await expect(page.getByTestId('anglo-video-web')).toHaveCount(web)
    await expect(page.getByTestId('anglo-video-celular')).toHaveCount(celular)
  })
}

// En el celular el título es "La radio de / Fray Bentos / siempre con vos" (28/11/2026): un renglón cada uno,
// a 37 px de cada borde; "Fray Bentos" y "siempre con vos" llegan al margen derecho y "La radio de" queda
// más corto. "Visión FM 96.5" sigue en el título sin verse, y la frase no va
test('en el celular, el título del hero son tres renglones con los dos de abajo a todo el ancho', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const h1 = page.locator('section[aria-label="Visión FM 96.5"] h1')
  await expect(h1).toHaveText(/Visión FM 96\.5\s+la radio de\s+Fray Bentos\s+siempre con vos/)
  await expect(page.locator('section[aria-label="Visión FM 96.5"] h1 ~ p')).toBeHidden()
  const renglones = await h1.evaluate((h) =>
    [...h.children]
      .filter((s) => s.getBoundingClientRect().height > 2)
      .map((s) => {
        const r = document.createRange()
        r.selectNodeContents(s)
        const rects = [...r.getClientRects()]
        const caja = r.getBoundingClientRect()
        return {
          renglones: new Set(rects.map((x) => Math.round(x.top))).size,
          izq: caja.left,
          der: caja.right,
        }
      }),
  )
  expect(renglones).toHaveLength(3)
  for (const r of renglones) {
    expect(r.renglones).toBe(1)
    expect(Math.abs(r.izq - 37)).toBeLessThan(5)
  }
  expect(Math.abs(renglones[1].der - 353)).toBeLessThan(6)
  expect(Math.abs(renglones[2].der - 353)).toBeLessThan(6)
  expect(renglones[0].der).toBeLessThan(320)
})

// En el Inicio del celular el encabezado va sobre la crema y sin la línea de abajo, tampoco al bajar
test('en el celular, el encabezado del Inicio no lleva la línea', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const header = page.locator('header').first()
  const borde = () => header.evaluate((h) => getComputedStyle(h).borderBottomColor)
  expect(await borde()).toBe('rgba(0, 0, 0, 0)')
  expect(await header.evaluate((h) => getComputedStyle(h).backgroundColor)).toBe(
    'rgb(250, 245, 235)',
  )
  await page.mouse.wheel(0, 600)
  await page.waitForTimeout(300)
  expect(await borde()).toBe('rgba(0, 0, 0, 0)')
})

// En el celular el dibujo se funde con la crema entero: si la imagen quieta y el video se fundieran por
// separado, la imagen se vería a través del video y el dibujo quedaría doble (28/11/2026)
test('en el celular, la imagen quieta no se ve a través del video del Anglo', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const video = page.getByTestId('anglo-video-celular')
  await expect(video).toBeAttached()
  const modos = await video.evaluate((v) => {
    const capas = [v, v.parentElement!.querySelector('img')!]
    let envoltorio: HTMLElement | null = v.parentElement
    while (envoltorio && getComputedStyle(envoltorio).mixBlendMode === 'normal')
      envoltorio = envoltorio.parentElement
    return {
      capas: capas.map((c) => getComputedStyle(c).mixBlendMode),
      envoltorio: envoltorio && getComputedStyle(envoltorio).mixBlendMode,
    }
  })
  expect(modos.capas).toEqual(['normal', 'normal'])
  expect(modos.envoltorio).toBe('multiply')
})
