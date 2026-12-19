import { expect, test } from '@playwright/test'

// En web, el cine del Inicio es un carrusel de afiches y termina en el recuadro "Ver cartelera", sin
// "Cartelera del … al …" (opción B del boceto del 10/12/2026)
test('en web, el cine del Inicio termina en el recuadro para ver la cartelera', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const cine = page.locator('section#cine')
  const recuadro = cine.getByRole('link', { name: 'Ver cartelera' }).filter({ visible: true })
  await expect(recuadro).toHaveCount(1)
  await expect(recuadro).toHaveAttribute('href', '/cinevision')
  await expect(cine.getByText(/^Cartelera del /)).toHaveCount(0)
})

// El nombre de cada entrevista del Inicio lleva a su página, no al archivo (8/11/2026)
test('en el Inicio, el nombre de cada entrevista lleva a su página', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const enlace = page.locator('section#radio ol li a').filter({ visible: true }).first()
  const href = await enlace.getAttribute('href')
  expect(href).toMatch(/^\/radio\/entrevistas\/[a-z0-9-]+$/)
  await enlace.click()
  await expect(page).toHaveURL(new RegExp(`${href}$`))
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

// En el celular, según el boceto del 8/12/2026: cada noticia es un solo enlace del tamaño justo de la foto
// y el texto, con la foto a la derecha tan alta como el texto; "Ver todas las noticias" es naranja y,
// debajo de "Escuchá de nuevo todas las entrevistas", van los canales de Spotify y YouTube (19/12/2026)
test('en el celular, cada noticia es un solo enlace y los botones del Inicio siguen el boceto', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const notas = await page
    .locator('section', { has: page.getByRole('heading', { name: 'Noticias', level: 2 }) })
    .locator('article')
    .evaluateAll((arts) =>
      arts.map((a) => {
        const enlaces = a.querySelectorAll('a')
        const enlace = enlaces[0].getBoundingClientRect()
        const foto = a.querySelector('img, [aria-hidden]')!.getBoundingClientRect()
        return { enlaces: enlaces.length, enlace: enlace.toJSON(), foto: foto.toJSON() }
      }),
    )
  expect(notas).toHaveLength(5)
  for (const n of notas) expect(n.enlaces).toBe(1)
  for (const n of notas.slice(1)) {
    // La foto ocupa el alto del enlace y llega a su borde derecho
    expect(Math.abs(n.foto.height - n.enlace.height)).toBeLessThan(1)
    expect(Math.abs(n.foto.right - n.enlace.right)).toBeLessThan(1)
    expect(n.foto.width).toBeGreaterThan(120)
  }
  const verTodas = page.getByRole('link', { name: /^Ver todas las noticias/ }).filter({ visible: true })
  expect(await verTodas.evaluate((a) => getComputedStyle(a).backgroundColor)).toBe('rgb(192, 58, 11)')
  await expect(
    page.getByRole('link', { name: 'Escuchá de nuevo todas las entrevistas', exact: true }).filter({ visible: true }),
  ).toBeVisible()
  const radio = page.locator('#radio')
  await expect(radio.getByRole('link', { name: 'Spotify', exact: true })).toHaveAttribute(
    'href',
    'https://open.spotify.com/show/1pmlD3VB81CJiQLLJ0SW5e',
  )
  await expect(radio.getByRole('link', { name: 'YouTube', exact: true })).toHaveAttribute(
    'href',
    'https://www.youtube.com/@RADIOVISION96.5',
  )
  // Entre bloques, también la de abajo del hero, la tira de publicidad va a todo el ancho, con la proporción de 320×100
  for (const ubicacion of ['inicio', 'inicio-noticias', 'inicio-cine', 'inicio-participa']) {
    const tira = page.locator(`aside[data-ubicacion="${ubicacion}"] [data-aviso] > *`).filter({ visible: true })
    await expect(tira).toHaveCount(1)
    const caja = (await tira.boundingBox())!
    expect(Math.round(caja.width)).toBe(358)
    expect(Math.abs(caja.height - 358 / 3.2)).toBeLessThan(1.5)
  }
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
  const borde = () => header.evaluate((h) => getComputedStyle(h).borderBottomWidth)
  expect(await borde()).toBe('0px')
  expect(await header.evaluate((h) => getComputedStyle(h).backgroundColor)).toBe(
    'rgb(250, 245, 235)',
  )
  await page.mouse.wheel(0, 600)
  await page.waitForTimeout(300)
  expect(await borde()).toBe('0px')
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
