import { describe, expect, it } from 'vitest'

import { estadoEstreno, ultimoDiaDeEstreno } from '@/sitio/cinevision/estreno'

describe('estado de estreno de una película', () => {
  const fecha = '2026-12-30T12:00:00.000Z'
  it('antes de la fecha es próximo estreno', () => {
    expect(estadoEstreno(fecha, '2026-12-29')).toBe('proximo')
  })
  it('la primera semana es estreno, contando el día del estreno', () => {
    expect(estadoEstreno(fecha, '2026-12-30')).toBe('estreno')
    expect(estadoEstreno(fecha, '2027-01-05')).toBe('estreno')
    expect(ultimoDiaDeEstreno(fecha)).toBe('2027-01-05')
  })
  it('después, y sin fecha, queda en cartelera', () => {
    expect(estadoEstreno(fecha, '2027-01-06')).toBe('cartelera')
    expect(estadoEstreno(null, '2027-01-06')).toBe('cartelera')
  })
})
