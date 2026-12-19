import { expect, test } from '@playwright/test'

// Pie en web: los grupos del menú en el mismo orden que el encabezado, las redes y los legales.
test('en web, el pie repite el menú y tiene redes y legales', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const pie = page.getByRole('contentinfo')

  const grupos = pie.getByRole('navigation').getByRole('heading', { level: 2 })
  await expect(grupos).toHaveText(['Radio', 'Noticias', 'Cinevisión', 'Institucional'])
  await expect(pie.getByRole('link', { name: 'Publicidad' })).toHaveAttribute(
    'href',
    '/institucional/publicidad',
  )
  // Sin la sección de precios (30/11/2026), Cinevisión lleva "Cómo llegar" en lugar de "Entradas y precios"
  await expect(pie.getByRole('link', { name: 'Cómo llegar' })).toHaveAttribute(
    'href',
    '/cinevision#como-llegar',
  )
  await expect(pie.getByRole('link', { name: 'Entradas y precios' })).toHaveCount(0)
  await expect(pie.getByRole('link', { name: 'Opinión' })).toBeVisible()

  // Las redes salen de Ajustes, en el orden cargado, y el WhatsApp sale del número de la radio y va al final. Los datos
  // de ejemplo traen los de la radio (src/seed/contacto.ts). Cada una lleva su logo, no el ícono genérico de enlace.
  const redes = pie.getByRole('link', { name: / de Visión$/ })
  await expect(redes).toHaveCount(5)
  expect(
    await redes.evaluateAll((els) =>
      els.map((e) => `${e.getAttribute('aria-label')} ${e.getAttribute('href')}`),
    ),
  ).toEqual([
    'Instagram de Visión https://www.instagram.com/radiovisionfm96.5/',
    'Facebook de Visión https://www.facebook.com/VisionFMFrayBentos/',
    'YouTube de Visión https://www.youtube.com/@RADIOVISION96.5',
    'Spotify de Visión https://open.spotify.com/show/1pmlD3VB81CJiQLLJ0SW5e',
    // El número lo cambia la prueba de integración de la caché, que corre antes en la misma base
    expect.stringMatching(/^WhatsApp de Visión https:\/\/wa\.me\/598\d{8}$/),
  ])
  await expect(redes.locator('svg[fill="currentColor"]')).toHaveCount(5)

  const legales = pie.getByRole('navigation', { name: 'Legal' }).getByRole('link')
  await expect(legales).toHaveText(['Aviso legal', 'Privacidad', 'Cookies', 'Condiciones de uso'])
  await expect(pie.getByRole('link', { name: 'Labs Fray Bentos' })).toBeVisible()
})

// En el celular y en tablet, el pie lleva solo las cinco páginas del menú, en una sola línea (11/12/2026)
for (const ancho of [320, 390, 768]) {
  test(`a ${ancho} px, el pie lleva las cinco páginas en una sola línea`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 900 })
    await page.goto('/')
    const pie = page.getByRole('contentinfo')
    const enlaces = pie.getByRole('navigation', { name: 'Secciones' }).getByRole('link')
    await expect(enlaces).toHaveText([
      'Programación',
      'Entrevistas',
      'Noticias',
      'Cinevisión',
      'Institucional',
    ])
    const cajas = await enlaces.evaluateAll((els) => els.map((e) => e.getBoundingClientRect()))
    expect(new Set(cajas.map((c) => Math.round(c.top))).size).toBe(1)
    expect(Math.max(...cajas.map((c) => c.right))).toBeLessThanOrEqual(ancho - 16 + 1)
    await expect(pie.getByRole('heading', { name: 'Radio', level: 2 })).toBeHidden()
    await expect(pie.getByRole('link', { name: 'WhatsApp de Visión' })).toBeVisible()
    await expect(pie.getByRole('navigation', { name: 'Legal' }).getByRole('link')).toHaveCount(4)
  })
}
