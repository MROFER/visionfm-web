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

// Quiénes somos tiene su página, con «Nuestra historia». Los años van en 32 px en web (6/11/2026)
test('Quiénes somos lleva la historia, con los años en 32 px en web', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/institucional/nosotros')
  await expect(page.getByRole('heading', { level: 1, name: 'Quiénes somos' })).toBeVisible()
  const historia = page.locator('section[aria-labelledby="titulo-historia"]')
  const anio = historia.locator('ol li > span:not([aria-hidden])').first()
  await expect(anio).toHaveCSS('font-size', '32px')
  await page
    .getByRole('link', { name: 'Institucional', exact: true })
    .filter({ visible: true })
    .last()
    .click()
  await expect(page).toHaveURL(/\/institucional$/)
})

// Quiénes somos (17/12/2026): la frase de apertura debajo del título, el relato, la línea de tiempo y un
// cierre con tres caminos
test('Quiénes somos lleva la frase, el relato y tres caminos para seguir', async ({ page }) => {
  await page.goto('/institucional/nosotros')
  await expect(
    page.getByText('Frase de ejemplo: qué es Visión, en una sola oración.', { exact: true }),
  ).toBeVisible()
  await expect(page.getByRole('region', { name: 'Nuestro relato' }).locator('p')).toHaveCount(2)
  const caminos = page.getByRole('region', { name: 'Seguí conociendo Visión' })
  await expect(caminos.getByRole('button', { name: 'Escuchar en vivo' })).toBeVisible()
  await expect(caminos.getByRole('link', { name: /Conocé al equipo/ })).toHaveAttribute(
    'href',
    '/institucional/equipo',
  )
  await expect(caminos.getByRole('link', { name: /Sumate a Visión/ })).toHaveAttribute(
    'href',
    '/institucional/sumarse',
  )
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
