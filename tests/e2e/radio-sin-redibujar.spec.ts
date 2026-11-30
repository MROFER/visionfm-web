import { expect, test } from '@playwright/test'

import { silencioMp3 } from '../../src/seed/imagenes'

// Con el vivo sonando, la página no se vuelve a dibujar varias veces por segundo (30/11/2026): en el
// Inicio del celular eso trababa el deslizar de costado de las secciones de Noticias.
test('con el vivo sonando, el Inicio no se vuelve a dibujar a cada rato', async ({ page }) => {
  const audio = silencioMp3(120)
  await page.route(
    (url) => url.protocol === 'https:' && url.hostname !== 'localhost',
    (route) =>
      route.request().resourceType() === 'media'
        ? route.fulfill({ status: 200, contentType: 'audio/mpeg', body: audio })
        : route.continue(),
  )
  // Cuenta cada vez que React confirma cambios, con el mismo gancho que usan sus herramientas
  await page.addInitScript(() => {
    const w = window as unknown as { __dibujos: number; __REACT_DEVTOOLS_GLOBAL_HOOK__: unknown }
    w.__dibujos = 0
    let id = 0
    w.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
      supportsFiber: true,
      renderers: new Map(),
      inject: () => ++id,
      onCommitFiberRoot: () => void w.__dibujos++,
      onCommitFiberUnmount: () => {},
      onPostCommitFiberRoot: () => {},
      checkDCE: () => {},
    }
  })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Escuchar la radio en vivo' }).first().click()
  await page.waitForFunction(() => {
    const a = document.querySelector('audio')
    return !!a && !a.paused && a.currentTime > 1
  })
  const dibujos = () => page.evaluate(() => (window as unknown as { __dibujos: number }).__dibujos)
  const antes = await dibujos()
  await page.waitForFunction(
    (t) => document.querySelector('audio')!.currentTime > t + 3,
    await page.evaluate(() => document.querySelector('audio')!.currentTime),
  )
  // En tres segundos de audio el navegador avisa del tiempo unas doce veces; antes cada aviso redibujaba
  expect(await dibujos()).toBeLessThanOrEqual(antes + 2)
})
