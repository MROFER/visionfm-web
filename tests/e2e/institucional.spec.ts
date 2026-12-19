import { expect, test } from '@playwright/test'

const TARJETAS = [
  ['Quiénes somos', '/institucional/nosotros'],
  ['Equipo', '/institucional/equipo'],
  ['Ser parte', '/institucional/sumarse'],
  ['Tu música', '/institucional/musica'],
  ['Publicidad', '/institucional/publicidad'],
  ['Contacto', '/institucional/contacto'],
] as const

// Institucional (3/12/2026): seis tarjetas, una por página, en vez de una sola página larga con anclas
test('Institucional muestra seis tarjetas y cada una lleva a su página', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/institucional')
  const tarjetas = page.locator('main').getByRole('listitem').getByRole('link')
  await expect(tarjetas).toHaveCount(TARJETAS.length)
  for (const [i, [titulo, href]] of TARJETAS.entries()) {
    await expect(tarjetas.nth(i)).toHaveAttribute('href', href)
    await expect(tarjetas.nth(i).getByRole('heading', { level: 2 })).toHaveText(titulo)
  }
  // Ya no está la cinta de anclas
  await expect(page.getByRole('navigation', { name: 'Secciones institucionales' })).toHaveCount(0)

  // En web van de a tres por fila
  const cajas = await tarjetas.evaluateAll((as) => as.map((a) => a.getBoundingClientRect().top))
  expect(new Set(cajas).size).toBe(2)

  // Se toca la tarjeta, no otro link con el mismo nombre (el aviso de publicidad lleva a Publicidad)
  for (const [i, [, href]] of TARJETAS.entries()) {
    await page.goto('/institucional')
    await tarjetas.nth(i).click()
    await expect(page).toHaveURL(new RegExp(`${href}$`))
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  }
})

// Desde el 14/12/2026 la tarjeta es blanca y no se oscurece: sube y la sombra crece
test('con el mouse encima, la tarjeta sube y la sombra crece', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/institucional')
  const tarjeta = page.locator('main').getByRole('link', { name: /^Equipo/ })
  const sombra = await tarjeta.evaluate((a) => getComputedStyle(a).boxShadow)
  await tarjeta.hover()
  await expect.poll(() => tarjeta.evaluate((a) => getComputedStyle(a).boxShadow)).not.toBe(sombra)
  await expect.poll(() => tarjeta.evaluate((a) => getComputedStyle(a).translate)).not.toBe('none')
})

test('en el celular las tarjetas van una debajo de la otra', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/institucional')
  const tarjetas = page.locator('main').getByRole('listitem').getByRole('link')
  const xs = await tarjetas.evaluateAll((as) => as.map((a) => a.getBoundingClientRect().left))
  expect(new Set(xs).size).toBe(1)
})

// Quiénes somos tiene su página, con la línea de tiempo. Los años van en 32 px en web (6/11/2026)
test('Quiénes somos lleva la historia, con los años en 32 px en web', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/institucional/nosotros')
  await expect(page.getByRole('heading', { level: 1, name: 'Quiénes somos' })).toBeVisible()
  const historia = page.getByRole('region', { name: 'Línea de tiempo' })
  const anio = historia.locator('ol li > span:not([aria-hidden])').first()
  await expect(anio).toHaveCSS('font-size', '32px')
  await page
    .getByRole('link', { name: 'Institucional', exact: true })
    .filter({ visible: true })
    .last()
    .click()
  await expect(page).toHaveURL(/\/institucional$/)
})

// Quiénes somos, versión corta (17/12/2026): solo el texto, en tres partes con su subtítulo, y la línea de tiempo
// dentro de la segunda, sin título propio. Sin botones.
test('Quiénes somos lleva el texto en tres partes, con la línea de tiempo en la segunda', async ({
  page,
}) => {
  await page.goto('/institucional/nosotros')
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 2 })).toHaveText([
    'Una voz propia. Una historia compartida.',
    'Una historia construida a través del tiempo',
    'Una radio con identidad propia',
  ])
  await expect(main.locator('blockquote')).toHaveText('Visión FM 96.5 es una de esas voces.')
  await expect(main.getByRole('listitem').filter({ hasText: 'Feminista y plural.' })).toBeVisible()

  // La línea de tiempo va entre la segunda parte y la tercera, con sus seis hitos y el último como «Hoy»
  const linea = main.getByRole('region', { name: 'Línea de tiempo' })
  await expect(linea.locator('ol > li')).toHaveCount(6)
  await expect(linea.locator('ol > li').last()).toContainText('Hoy')
  await expect(linea.locator('ol > li').first()).toContainText('2000')
  const enOrden = await main.evaluate((m) => {
    const [, segunda, tercera] = [...m.querySelectorAll('h2')]
    const l = m.querySelector('section[aria-label="Línea de tiempo"]')
    const sigue = (a: Node, b: Node) =>
      Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)
    return Boolean(l && sigue(segunda, l) && sigue(l, tercera))
  })
  expect(enOrden).toBe(true)
  await expect(page.getByRole('heading', { name: 'Nuestra historia' })).toHaveCount(0)

  // Por ahora, solo el texto: sin botones ni caminos para seguir
  await expect(main.getByRole('button', { name: 'Escuchar en vivo' })).toHaveCount(0)
  await expect(main.getByRole('region', { name: 'Seguí conociendo Visión' })).toHaveCount(0)
})

// En el celular la línea de tiempo se enciende siguiendo el dedo (19/12/2026): los puntos de más abajo arrancan
// apagados y al bajar hasta el final quedan todos prendidos
test('En el celular la línea de tiempo se va encendiendo al bajar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await page.goto('/institucional/nosotros')
  const hitos = page.getByRole('region', { name: 'Línea de tiempo' }).locator('ol > li')
  await hitos
    .first()
    .evaluate((li) => window.scrollTo(0, li.getBoundingClientRect().top + scrollY - 400))
  await expect(hitos.first()).not.toHaveAttribute('data-apagado')
  await expect(hitos.last()).toHaveAttribute('data-apagado', '')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await expect(page.locator('ol > li[data-apagado]')).toHaveCount(0)
})

// Programación ya no lleva "Las voces de Visión" ni el enlace al equipo (17/12/2026): el equipo está en Institucional
test('Programación no muestra «Las voces de Visión»', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/radio/programacion')
  await expect(page.getByRole('heading', { level: 1, name: 'Programación' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Las voces de Visión' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Todo el equipo' })).toHaveCount(0)
})

test('el formulario de música pide el link para escucharla y la autorización', async ({ page }) => {
  await page.goto('/institucional/musica')
  await page.getByRole('button', { name: 'Enviar mi música' }).click()
  await expect(page.getByText('Pegá un link para escuchar tu música.')).toBeVisible()
  await expect(
    page.getByText('Para enviar, confirmá que podés compartir este material.'),
  ).toBeVisible()
})
