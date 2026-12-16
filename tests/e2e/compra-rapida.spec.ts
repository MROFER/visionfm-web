import { expect, test } from '@playwright/test'

// Compra rápida (boceto aprobado el 3/12/2026): una ventana flotante y centrada, en la compu y en el
// celular, para elegir película, día y función. Cada campo se habilita cuando el anterior tiene valor
for (const ancho of [390, 1440]) {
  test(`a ${ancho} px, Compra rápida abre una ventana centrada que se completa en orden`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: ancho, height: 900 })
    await page.goto('/cinevision')
    await page.getByRole('button', { name: 'Compra rápida' }).click()

    const ventana = page.getByRole('dialog', { name: 'Compra rápida' })
    await expect(ventana).toBeVisible()
    const caja = (await ventana.boundingBox())!
    // Centrada: el mismo espacio a los dos costados y arriba que abajo
    expect(Math.abs(caja.x - (ancho - caja.x - caja.width))).toBeLessThanOrEqual(1)
    expect(Math.abs(caja.y - (900 - caja.y - caja.height))).toBeLessThanOrEqual(1)

    const pelicula = ventana.getByLabel('Película')
    test.skip((await pelicula.count()) === 0, 'Hace falta una función que todavía no empezó')
    const dia = ventana.getByLabel('Día')
    const funcion = ventana.getByLabel('Función')
    const elegir = ventana.getByRole('button', { name: 'Elegir butacas' })
    await expect(dia).toBeDisabled()
    await expect(funcion).toBeDisabled()
    await expect(elegir).toBeDisabled()

    await pelicula.selectOption({ index: 1 })
    await expect(dia).toBeEnabled()
    await expect(funcion).toBeDisabled()
    await dia.selectOption({ index: 1 })
    await expect(funcion).toBeEnabled()
    await funcion.selectOption({ index: 1 })
    await expect(elegir).toBeEnabled()

    // Mientras no estén las pantallas de compra, lleva a la película en el día elegido
    const diaElegido = await dia.inputValue()
    await elegir.click()
    await expect(page).toHaveURL(new RegExp(`/cinevision/[^/?]+\\?dia=${diaElegido}#funciones$`))
  })
}

test('se cierra con la cruz, con Esc y tocando afuera', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/cinevision')
  const boton = page.getByRole('button', { name: 'Compra rápida' })
  const ventana = page.getByRole('dialog', { name: 'Compra rápida' })

  await boton.click()
  await ventana.getByRole('button', { name: 'Cerrar' }).click()
  await expect(ventana).toBeHidden()

  await boton.click()
  await page.keyboard.press('Escape')
  await expect(ventana).toBeHidden()

  await boton.click()
  await page.mouse.click(5, 5)
  await expect(ventana).toBeHidden()
})

// En la película (4/12/2026): "Comprar entrada" a la derecha de Funciones abre la misma ventana con esa
// película ya elegida, y arranca por el día
test('en la película, Comprar entrada abre la ventana con la película ya elegida', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/cinevision')
  const tarjeta = page.locator('#cartelera a[href^="/cinevision/"]').first()
  test.skip((await tarjeta.count()) === 0, 'Hace falta una película en cartelera')
  const href = (await tarjeta.getAttribute('href'))!
  await page.goto(href)

  const boton = page.locator('#funciones').getByRole('button', { name: 'Comprar entrada' })
  test.skip((await boton.count()) === 0, 'Hace falta una función esta semana')
  await boton.click()
  // Arriba, la ventana dice lo mismo que el botón (15/12/2026)
  const ventana = page.getByRole('dialog', { name: 'Comprar entrada' })
  await expect(ventana).toBeVisible()
  const pelicula = ventana.getByLabel('Película')
  test.skip((await pelicula.count()) === 0, 'Hace falta una función que todavía no empezó')
  await expect(pelicula).toHaveValue(href.split('/').pop()!.split('?')[0])
  await expect(ventana.getByLabel('Día')).toBeEnabled()
})
