import { expect, test, type Page } from '@playwright/test'

// Cartelera de Cinevisión (29/11/2026): CARTELERA en mayúsculas y sin línea, Compra rápida a la derecha con
// la fecha chica debajo, los días con el "+" en el celular y los nombres centrados bajo el afiche.

/** Alto de las mayúsculas y dónde empiezan, medidos con la letra del título. */
async function mayusculas(page: Page, selector: string) {
  return page.locator(selector).evaluate((h) => {
    const cs = getComputedStyle(h)
    const f = parseFloat(cs.fontSize)
    const c = document.createElement('canvas').getContext('2d')!
    c.font = `${cs.fontWeight} ${f}px ${cs.fontFamily}`
    const m = c.measureText(h.textContent!.trim())
    const caja = h.getBoundingClientRect()
    const base =
      caja.top +
      (f - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 +
      m.fontBoundingBoxAscent
    return {
      arriba: base - m.actualBoundingBoxAscent,
      abajo: base,
      ancho: caja.width,
      borde: cs.borderBottomWidth,
      mayus: cs.textTransform,
    }
  })
}

for (const ancho of [390, 1440]) {
  test(`a ${ancho} px, las mayúsculas de CARTELERA van de borde a borde de adentro de Compra rápida`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: ancho, height: 900 })
    await page.goto('/cinevision')
    const t = await mayusculas(page, '#titulo-cartelera')
    expect(t.mayus).toBe('uppercase')
    // Sin la línea de abajo: ni en el título ni en su fila
    const fila = await page
      .locator('#titulo-cartelera')
      .evaluate((h) => getComputedStyle(h.parentElement!).borderBottomWidth)
    expect(fila).toBe('0px')

    const boton = page.getByRole('link', { name: 'Compra rápida' })
    await expect(boton).toHaveAttribute('href', '#como-llegar')
    const b = (await boton.boundingBox())!
    expect(Math.abs(b.y + 2 - t.arriba)).toBeLessThanOrEqual(1.5)
    expect(Math.abs(b.y + b.height - 2 - t.abajo)).toBeLessThanOrEqual(1.5)

    // La fecha, chica y sin negrita, debajo del botón y alineada con su borde derecho
    const fecha = page.locator('#cartelera').getByText(/^Del \d+\/\d+ al \d+\/\d+$/)
    const f = (await fecha.boundingBox())!
    expect(f.y).toBeGreaterThan(b.y + b.height)
    expect(Math.abs(f.x + f.width - (b.x + b.width))).toBeLessThanOrEqual(1)
    expect(Number(await fecha.evaluate((e) => getComputedStyle(e).fontWeight))).toBeLessThanOrEqual(
      500,
    )
  })
}

// PRÓXIMOS ESTRENOS siempre en un renglón, también en pantallas angostas, y centrado en el celular
for (const ancho of [320, 390, 1440]) {
  test(`a ${ancho} px, PRÓXIMOS ESTRENOS entra en un renglón`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 900 })
    await page.goto('/cinevision')
    const h = page.locator('#titulo-estrenos')
    test.skip((await h.count()) === 0, 'Hace falta un próximo estreno')
    const r = await h.evaluate((e) => {
      const rango = document.createRange()
      rango.selectNodeContents(e)
      const caja = rango.getBoundingClientRect()
      const cs = getComputedStyle(e)
      return {
        renglones: rango.getClientRects().length,
        izq: caja.left,
        der: caja.right,
        mayus: cs.textTransform,
        borde: cs.borderBottomWidth,
      }
    })
    expect(r.renglones).toBe(1)
    expect(r.mayus).toBe('uppercase')
    expect(r.borde).toBe('0px')
    expect(r.der).toBeLessThanOrEqual(ancho - 16)
    if (ancho < 768) expect(Math.abs(r.izq - (ancho - r.der))).toBeLessThanOrEqual(1.5)
  })
}

test('en el celular, los días tienen el "+" y los nombres van centrados bajo el afiche', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/cinevision')
  const dias = page.getByRole('tablist', { name: 'Días de función' })
  test.skip((await dias.count()) === 0, 'Hace falta más de un día con funciones')
  const mas = page
    .locator('#cartelera')
    .getByRole('button', { name: 'Ver más días', includeHidden: true })
  const hayMas = await dias.evaluate((n) => n.scrollWidth > n.clientWidth + 4)
  await expect(mas).toHaveCSS('opacity', hayMas ? '1' : '0')
  if (hayMas) {
    await mas.click()
    await expect.poll(() => dias.evaluate((n) => n.scrollLeft)).toBeGreaterThan(0)
  }

  for (const lista of ['#cartelera-del-dia', '#estrenos ul']) {
    const nombre = page.locator(`${lista} li a > span.font-titulos`).first()
    if ((await nombre.count()) === 0) continue
    await expect(nombre).toHaveCSS('text-align', 'center')
  }
})

test('en web, los días no muestran el "+"', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/cinevision')
  const mas = page
    .locator('#cartelera')
    .getByRole('button', { name: 'Ver más días', includeHidden: true })
  test.skip((await mas.count()) === 0, 'Hace falta más de un día con funciones')
  await expect(mas).toBeHidden()
})

// En el celular CARTELERA mide lo mismo que PRÓXIMOS ESTRENOS, también cuando la pantalla obliga a achicarlos
for (const ancho of [320, 390]) {
  test(`a ${ancho} px, CARTELERA y PRÓXIMOS ESTRENOS tienen el mismo tamaño`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 900 })
    await page.goto('/cinevision')
    const estrenos = page.locator('#titulo-estrenos')
    test.skip((await estrenos.count()) === 0, 'Hace falta un próximo estreno')
    const cartelera = await page
      .locator('#titulo-cartelera')
      .evaluate((e) => getComputedStyle(e).fontSize)
    expect(cartelera).toBe(await estrenos.evaluate((e) => getComputedStyle(e).fontSize))
    expect(parseFloat(cartelera)).toBeLessThanOrEqual(28)
  })
}
