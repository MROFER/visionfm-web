import { describe, expect, it } from 'vitest'

import { haceCuanto } from '@/sitio/admin/panel/AccionesCliente'
import { type Aviso, diasHasta, sinLeer } from '@/sitio/admin/panel/avisos'

const aviso = (clave: string, fecha: string): Aviso => ({
  clave,
  area: 'noticias',
  antes: 'Para revisar:',
  etiqueta: 'Noticias',
  fecha,
  href: '/admin',
})

describe('avisos del panel', () => {
  it('cuenta los días que faltan por día calendario', () => {
    const hoy = new Date(2026, 11, 2, 22, 0)
    expect(diasHasta(new Date(2026, 11, 2, 9, 0), hoy)).toBe(0)
    expect(diasHasta(new Date(2026, 11, 3, 1, 0), hoy)).toBe(1)
    expect(diasHasta(new Date(2026, 11, 6, 0, 0), hoy)).toBe(4)
  })

  it('son nuevos solo los avisos posteriores a "Marcar todo como leído"', () => {
    const avisos = [aviso('a', '2026-12-02T10:00:00.000Z'), aviso('b', '2026-12-02T12:00:00.000Z')]
    expect(sinLeer(avisos, null)).toEqual(new Set(['a', 'b']))
    expect(sinLeer(avisos, '2026-12-02T11:00:00.000Z')).toEqual(new Set(['b']))
    expect(sinLeer(avisos, '2026-12-02T13:00:00.000Z').size).toBe(0)
  })

  it('dice hace cuánto pasó cada aviso', () => {
    const ahora = new Date('2026-12-02T12:00:00.000Z').getTime()
    expect(haceCuanto('2026-12-02T11:59:50.000Z', ahora)).toBe('recién')
    expect(haceCuanto('2026-12-02T11:55:00.000Z', ahora)).toBe('hace 5 min')
    expect(haceCuanto('2026-12-02T09:00:00.000Z', ahora)).toBe('hace 3 h')
    expect(haceCuanto('2026-12-01T12:00:00.000Z', ahora)).toBe('ayer')
    expect(haceCuanto('2026-11-28T12:00:00.000Z', ahora)).toBe('hace 4 días')
  })
})
