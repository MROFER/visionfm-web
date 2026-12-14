import { expect, test, type Page } from '@playwright/test'

// Mapa de publicidad (docs/07-permisos-y-publicidad.md, sección 3): casi todas las páginas llevan una
// arriba y otra al final, y el Inicio una entre cada bloque. Se cuentan las que se ven en cada tamaño.
const NOTA = '/noticias/locales/la-rambla-suma-nuevas-luminarias-led-en-el-tramo-del-anglo'

const avisos = (page: Page) => page.getByRole('complementary', { name: 'Publicidad' })

async function contar(page: Page, ruta: string) {
  await page.goto(ruta)
  return avisos(page).count()
}

async function unaEntrevista(page: Page) {
  await page.goto('/radio/entrevistas')
  return (await page.locator('ol li a').first().getAttribute('href'))!
}

for (const [nombre, tamano] of [
  ['en web', { width: 1440, height: 900 }],
  ['en el celular', { width: 390, height: 844 }],
] as const) {
  test.describe(nombre, () => {
    test.use({ viewport: tamano })

    test('cada página tiene sus publicidades', async ({ page }) => {
      const entrevista = await unaEntrevista(page)
      // En web, la nota suma la columna de cuadrados del costado
      const costado = nombre === 'en web' ? 1 : 0
      const esperadas: [string, number][] = [
        ['/', 4],
        ['/noticias', 2],
        ['/noticias/locales', 2],
        [NOTA, 2 + costado],
        // Una nota larga suma la del medio
        ['/noticias/opinion/que-nos-dice-el-anglo-sobre-el-futuro-de-la-ciudad', 3 + costado],
        ['/radio/programacion', 2],
        ['/radio/entrevistas', 1],
        // En web, cada entrevista suma los cuadrados entre la tarjeta y «Más entrevistas» y, desde el
        // 14/12/2026, el cuadrado a la par de la tarjeta
        [entrevista, 2 + costado * 2],
        // En el celular, la del reproductor a pantalla completa. En web no hay página En vivo (3/12/2026)
        ...(nombre === 'en web' ? [] : ([['/radio/en-vivo', 1]] as [string, number][])),
        ['/institucional', 1],
        // Quiénes somos y Equipo, en su página desde el 3/12/2026
        ['/institucional/nosotros', 1],
        ['/institucional/equipo', 1],
      ]
      for (const [ruta, cuantas] of esperadas) {
        await page.goto(ruta)
        await expect(avisos(page), ruta).toHaveCount(cuantas)
      }
    })
  })
}

test('en web, Noticias termina con la publicidad y «¿Tenés una noticia?»', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  expect(await contar(page, '/noticias')).toBe(2)
  const participa = page.getByRole('region', { name: 'Participá' })
  await expect(participa).toBeVisible()
  // La publicidad de abajo va justo antes
  const antes = await participa.evaluate((p) => {
    const ultima = [...document.querySelectorAll('aside[aria-label="Publicidad"]')].at(-1)!
    return Boolean(ultima.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING)
  })
  expect(antes).toBe(true)
})

test('la publicidad del final de la nota va antes de «Seguí leyendo»', async ({ page }) => {
  await page.goto(NOTA)
  const ultima = page.locator('aside[data-ubicacion="noticias-nota-abajo"]')
  const antes = await ultima.evaluate((a) => {
    const segui = document.getElementById('segui-leyendo')!
    const fin = document.querySelector('article')!
    return (
      Boolean(fin.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING) &&
      Boolean(a.compareDocumentPosition(segui) & Node.DOCUMENT_POSITION_FOLLOWING)
    )
  })
  expect(antes).toBe(true)
})

test('en el celular, la publicidad de Cinevisión es la tira de 320×100', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/cinevision')
  const pieza = page
    .locator('aside[data-ubicacion="cinevision"]')
    .locator('img:visible, a:visible')
    .first()
  await expect(pieza).toBeVisible()
  const caja = (await pieza.boundingBox())!
  expect(Math.round(caja.width)).toBe(320)
  expect(Math.abs(caja.height - 100)).toBeLessThanOrEqual(2)
})

// Sin rótulo "Publicidad" arriba de los avisos (30/11/2026): se ve el aviso y nada más. El espacio libre
// es la caja con "Publicidad" adentro, que lleva a anunciar.
for (const [nombre, tamano] of [
  ['en web', { width: 1440, height: 900 }],
  ['en el celular', { width: 390, height: 844 }],
] as const) {
  test(`${nombre}, los avisos no llevan el rótulo "Publicidad" arriba`, async ({ page }) => {
    await page.setViewportSize(tamano)
    for (const ruta of ['/', NOTA, '/cinevision']) {
      await page.goto(ruta)
      // Espera a que lleguen los anuncios: la caja de carga desaparece
      await expect(
        page.locator('aside[aria-label="Publicidad"] div[aria-hidden].border'),
      ).toHaveCount(0)
      const rotulos = await page.evaluate(
        () =>
          [...document.querySelectorAll('aside[aria-label="Publicidad"] span')].filter(
            (s) =>
              s.textContent?.trim().toLowerCase() === 'publicidad' && s.getClientRects().length > 0,
          ).length,
      )
      expect(rotulos, ruta).toBe(0)
      // Si un espacio está libre, dice "Publicidad" adentro y lleva a anunciar
      const libres = page.getByRole('link', { name: 'Publicidad: anunciá en Visión' })
      for (const libre of await libres.all()) {
        if (!(await libre.isVisible())) continue
        await expect(libre).toHaveText(/^Publicidad/)
      }
    }
  })
}
