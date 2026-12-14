import { expect, test } from '@playwright/test'

// Menú de web (3/12/2026): cinco links directos, sin desplegables, y sin página En vivo. El celular queda igual.
test('en web, el menú tiene cinco links directos y no despliega nada', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/noticias')
  const menu = page.getByRole('navigation', { name: 'Principal' })
  const links = menu.getByRole('link')
  await expect(links).toHaveText([
    'Programación',
    'Entrevistas',
    'Noticias',
    'Cinevisión',
    'Institucional',
  ])
  await expect(menu.getByRole('link', { name: 'Programación' })).toHaveAttribute(
    'href',
    '/radio/programacion',
  )
  await expect(menu.getByRole('link', { name: 'Entrevistas' })).toHaveAttribute(
    'href',
    '/radio/entrevistas',
  )
  await expect(menu.getByRole('button')).toHaveCount(0)

  // Al pasar el mouse no se abre ninguna lista
  await menu.getByRole('link', { name: 'Institucional' }).hover()
  await page.waitForTimeout(300)
  await expect(page.getByRole('banner').getByRole('link', { name: 'Ser parte' })).toHaveCount(0)

  // El de la página lleva la marca, también en las páginas de adentro. Desde el 13/12/2026 la marca es el
  // pozo: el borde del encabezado se hunde bajo el enlace elegido, que queda marcado con data-elegido
  const subrayado = async (nombre: string) => {
    const enlace = menu.getByRole('link', { name: nombre })
    if ((await enlace.getAttribute('data-elegido')) === null) return false
    // Y la curva está debajo de ese enlace, con su mismo ancho
    const caja = (await enlace.boundingBox())!
    const pozo = (await page.locator('[data-pozo-barra]').boundingBox())!
    return Math.abs(pozo.x - caja.x) < 2 && Math.abs(pozo.width - caja.width) < 2
  }
  expect(await subrayado('Noticias')).toBe(true)
  await page.goto('/radio/entrevistas')
  expect(await subrayado('Entrevistas')).toBe(true)
  expect(await subrayado('Programación')).toBe(false)
  await page.goto('/institucional/contacto')
  expect(await subrayado('Institucional')).toBe(true)
})

test('en web no hay página En vivo: lleva al Inicio y el pie no la muestra', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/radio/en-vivo')
  await page.waitForURL((u) => u.pathname === '/')
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'En vivo' })).toBeHidden()
})

test('en el celular, En vivo sigue siendo el reproductor a pantalla completa', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/radio/en-vivo')
  await page.waitForTimeout(500)
  expect(new URL(page.url()).pathname).toBe('/radio/en-vivo')
  // Desde el 11/12/2026 el pie del celular lleva solo las cinco páginas del menú, sin En vivo
  await expect(page.getByRole('button', { name: 'Cerrar el reproductor' })).toBeVisible()
})
