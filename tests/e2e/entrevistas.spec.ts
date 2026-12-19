import { expect, test } from '@playwright/test'

// Entrevistas: pestañas solo de programas con entrevistas y filtro por fechas.
test('las pestañas son de programas con entrevistas', async ({ page }) => {
  await page.goto('/radio/entrevistas')

  // Los datos de ejemplo tienen entrevistas en tres programas: no aparecen los 22 de la grilla
  const pestanas = page.getByRole('navigation', { name: 'Programas' }).getByRole('link')
  await expect(pestanas).toHaveCount(4)
  await expect(pestanas.first()).toHaveText('Todos')
  await expect(page.getByRole('link', { name: 'Bocaditos' })).toHaveCount(0)
})

test('se filtra por un rango de fechas y se quita con la cruz', async ({ page }) => {
  await page.goto('/radio/entrevistas')

  await page.getByRole('button', { name: 'Filtrar por fecha' }).click()
  const panel = page.getByRole('dialog', { name: 'Filtrar por fecha' })
  // Las tres entrevistas de ejemplo son de los últimos días
  await panel.getByRole('radio', { name: /^Últimos 3 meses/ }).click()
  await panel.getByRole('button', { name: 'Ver 3 entrevistas' }).click()

  await expect(page).toHaveURL(/desde=\d{4}-\d{2}-\d{2}&hasta=\d{4}-\d{2}-\d{2}/)
  await expect(page.getByRole('heading', { level: 2, name: /^Entrevistas del / })).toBeVisible()
  await expect(page.locator('ol li')).toHaveCount(3)

  await page.getByRole('button', { name: 'Quitar el filtro por fecha' }).click()
  await expect(page).not.toHaveURL(/desde=/)
  await expect(page.getByRole('heading', { level: 2, name: 'Todas las entrevistas' })).toBeVisible()
})

test('en el celular se eligen las dos fechas a mano y el botón dice cuántas hay', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 })
  await page.goto('/radio/entrevistas')
  await page.getByRole('button', { name: 'Filtrar por fecha' }).click()
  const panel = page.getByRole('dialog', { name: 'Filtrar por fecha' })

  await panel.getByRole('radio', { name: 'Elegir las fechas' }).click()
  await expect(panel.getByRole('button', { name: 'Elegí las dos fechas' })).toBeDisabled()

  // Hoy no hay entrevistas en los datos de ejemplo; en la última semana, las tres
  const dia = (atras: number) =>
    new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Montevideo' }).format(
      new Date(Date.now() - atras * 86_400_000),
    )
  await panel.getByLabel('Desde').fill(dia(0))
  await panel.getByLabel('Hasta').fill(dia(0))
  await expect(panel.getByRole('button', { name: 'Sin entrevistas en esas fechas' })).toBeDisabled()
  // Al revés también vale: se dan vuelta
  await panel.getByLabel('Desde').fill(dia(0))
  await panel.getByLabel('Hasta').fill(dia(7))
  await expect(panel.getByRole('button', { name: 'Ver 3 entrevistas' })).toBeEnabled()

  await panel.getByRole('button', { name: 'Borrar' }).click()
  await expect(panel.getByRole('button', { name: 'Ver todas las entrevistas' })).toBeEnabled()
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
})

test.describe('en el celular, con el dedo', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('tocar el ícono del calendario con el panel abierto lo cierra y no lo vuelve a abrir', async ({
    page,
  }) => {
    await page.goto('/radio/entrevistas')
    const calendario = page.getByRole('button', { name: 'Filtrar por fecha' })
    // El ícono arriba de la pantalla, donde el panel que sube desde abajo no lo tapa
    await calendario.evaluate((e) => window.scrollBy(0, e.getBoundingClientRect().top - 110))
    const caja = await calendario.boundingBox()
    if (!caja) throw new Error('No se ve el calendario')
    const x = caja.x + caja.width / 2
    const y = caja.y + caja.height / 2

    await page.touchscreen.tap(x, y)
    const panel = page.getByRole('dialog', { name: 'Filtrar por fecha' })
    await expect(panel).toBeVisible()
    await page.touchscreen.tap(x, y)
    await expect(panel).toHaveCount(0)
    await expect(calendario).toHaveAttribute('aria-expanded', 'false')
  })
})

test('las direcciones viejas del filtro por mes siguen andando', async ({ page }) => {
  await page.goto('/radio/entrevistas?mes=2026-10')
  await expect(
    page.getByRole('heading', { level: 2, name: /^Entrevistas del 1 al 31 de octubre/ }),
  ).toBeVisible()
})

test('en el celular, el "+" de la cinta de programas se va al llegar al final', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 })
  await page.goto('/radio/entrevistas')

  const mas = page.getByRole('button', { name: 'Ver más programas' })
  await expect(mas).toHaveCSS('opacity', '1')

  const cinta = page.getByRole('navigation', { name: 'Programas' })
  await cinta.evaluate((el) => el.scrollTo({ left: el.scrollWidth }))
  await expect(mas).toHaveCSS('opacity', '0')

  await cinta.evaluate((el) => el.scrollTo({ left: 0 }))
  await expect(mas).toHaveCSS('opacity', '1')
})

test('cada entrevista tiene su página, con el reproductor y más entrevistas', async ({ page }) => {
  await page.goto('/radio/entrevistas')
  // Toda la tarjeta es el enlace (11/12/2026): el título es su primer renglón
  const tarjeta = page.locator('ol li a').first()
  const texto = (await tarjeta.locator('span.font-titulos').textContent())!.trim()
  await tarjeta.click()

  await expect(page).toHaveURL(/\/radio\/entrevistas\/[a-z0-9-]+$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(texto)
  await expect(
    page.getByRole('button', { name: /^Escuchar la entrevista a / }).first(),
  ).toBeVisible()
  await expect(page.getByRole('complementary').getByRole('link').first()).toBeVisible()
  await expect(
    page
      .getByRole('navigation', { name: 'Ruta' })
      .getByRole('link', { name: 'Entrevistas', exact: true })
      .filter({ visible: true }),
  ).toHaveAttribute('href', '/radio/entrevistas')
})

// Cada entrevista, en web: un cuadrado a la par de la tarjeta (14/12/2026)
test('en web, cada entrevista lleva un cuadrado a la par de la tarjeta', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/radio/entrevistas')
  await page.locator('ol li a').first().click()
  await expect(page).toHaveURL(/\/radio\/entrevistas\/[a-z0-9-]+$/)
  const aviso = page.locator('aside[data-ubicacion="radio-entrevista-titulo"]')
  await expect(aviso).toBeVisible()
  // El aviso rota y se vuelve a dibujar: entre una pieza y la otra el cuadro puede no estar. Se mide con
  // reintento, como los dos cuadrados de más abajo
  const tarjeta = (await page
    .getByRole('heading', { level: 1 })
    .locator('xpath=ancestor::article')
    .boundingBox())!
  await expect
    .poll(() =>
      aviso.evaluate((a, t) => {
        const r = a.querySelector('[data-aviso] > :last-child')?.getBoundingClientRect()
        if (!r) return 'sin cuadro'
        const tamano = `${Math.round(r.width)}×${Math.round(r.height)}`
        // A la par: el cuadrado queda dentro de la altura de la tarjeta y a su derecha
        const aLaPar = r.x > t.x + t.width && r.y < t.y + t.height
        return `${tamano}${aLaPar ? '' : ' fuera de lugar'}`
      }, tarjeta),
    )
    .toBe('300×250')

  await page.setViewportSize({ width: 390, height: 844 })
  await expect(aviso).toBeHidden()
})

// Cada entrevista, en web: dos cuadrados entre el reproductor y «Más entrevistas» (6/11/2026)
test('en web, cada entrevista lleva dos cuadrados arriba de «Más entrevistas»', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/radio/entrevistas')
  await page.locator('ol li a').first().click()
  await expect(page).toHaveURL(/\/radio\/entrevistas\/[a-z0-9-]+$/)
  const costado = page.locator('aside[data-ubicacion="radio-entrevista-costado"]')
  await expect(costado).toBeVisible()
  const cuadros = costado.locator('[data-aviso] > :last-child')
  await expect(cuadros).toHaveCount(2)
  // Los avisos rotan y se vuelven a dibujar: se miden los dos juntos, con reintento
  await expect
    .poll(() =>
      cuadros.evaluateAll((els) =>
        els.map((e) => {
          const r = e.getBoundingClientRect()
          return `${Math.round(r.width)}×${Math.round(r.height)}`
        }),
      ),
    )
    .toEqual(['300×250', '300×250'])
  const mas = (await page.locator('#mas-entrevistas').boundingBox())!
  const caja = (await costado.boundingBox())!
  expect(caja.y + caja.height).toBeLessThan(mas.y)

  await page.setViewportSize({ width: 390, height: 844 })
  await expect(costado).toBeHidden()
})

// En el Inicio, Entrevistas no tiene buscador: solo "Todas las entrevistas" (6/11/2026)
test('en el Inicio, Entrevistas lleva solo «Todas las entrevistas», sin buscador', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const seccion = page.locator('section#radio')
  await expect(
    seccion.getByRole('link', { name: 'Todas las entrevistas', exact: true }),
  ).toBeVisible()
  await expect(seccion.getByRole('searchbox')).toHaveCount(0)
  await expect(seccion.locator('form')).toHaveCount(0)
})

// Spotify y YouTube (19/12/2026): debajo del título, los canales de la radio, y en cada entrevista, su episodio y su
// video. Las de ejemplo no tienen enlaces propios, así que llevan a los canales de Ajustes (src/seed/contacto.ts)
const SPOTIFY = 'https://open.spotify.com/show/1pmlD3VB81CJiQLLJ0SW5e'
const YOUTUBE = 'https://www.youtube.com/@RADIOVISION96.5'
for (const ancho of [390, 1280]) {
  test(`a ${ancho} px, Entrevistas y cada entrevista llevan a Spotify y YouTube`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: ancho, height: 900 })
    await page.goto('/radio/entrevistas')
    const encabezado = page.getByRole('main')
    await expect(encabezado.getByText('También en', { exact: true })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Spotify', exact: true })).toHaveAttribute(
      'href',
      SPOTIFY,
    )
    await expect(page.getByRole('link', { name: 'YouTube', exact: true })).toHaveAttribute(
      'href',
      YOUTUBE,
    )

    await page.locator('ol li a').first().click()
    await expect(page).toHaveURL(/\/radio\/entrevistas\/[a-z0-9-]+$/)
    const [spotify, youtube] =
      ancho < 768 ? ['Spotify', 'YouTube'] : ['Escuchar en Spotify', 'Ver en YouTube']
    await expect(page.getByRole('link', { name: spotify, exact: true })).toHaveAttribute(
      'href',
      SPOTIFY,
    )
    await expect(page.getByRole('link', { name: youtube, exact: true })).toHaveAttribute(
      'href',
      YOUTUBE,
    )
  })
}
