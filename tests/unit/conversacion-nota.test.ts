import { describe, expect, it } from 'vitest'

import { esNuevoPara, tipoPorCambio } from '@/sitio/conversacion/conversacion'
import { cuando, fechaDeLaNota, haceCuanto } from '@/sitio/admin/nota/fechas'

describe('conversación de la nota', () => {
  it('anota cada cambio de estado con su nombre', () => {
    expect(tipoPorCambio('borrador', 'en-revision')).toBe('envio')
    expect(tipoPorCambio('devuelta', 'en-revision')).toBe('reenvio')
    expect(tipoPorCambio('publicada', 'en-revision')).toBe('correccion')
    expect(tipoPorCambio('en-revision', 'devuelta')).toBe('devolvio')
    expect(tipoPorCambio('en-revision', 'publicada')).toBe('publico')
    expect(tipoPorCambio('publicada', 'publicada')).toBeNull()
    expect(tipoPorCambio('en-revision', 'borrador')).toBeNull()
  })

  it('cuenta como nuevo solo lo que escribió otro y no se vio', () => {
    expect(esNuevoPara({ autor: 2, texto: 'Falta la fuente', leidoPor: [2] }, 1)).toBe(true)
    expect(esNuevoPara({ autor: 2, texto: 'Falta la fuente', leidoPor: [2, 1] }, 1)).toBe(false)
    expect(esNuevoPara({ autor: { id: 1 }, texto: 'Listo', leidoPor: [] }, 1)).toBe(false)
    // Los cambios sin texto se ven pero no suman al número
    expect(esNuevoPara({ autor: 2, tipo: 'envio', texto: null, leidoPor: [] }, 1)).toBe(false)
  })

  it('dice cuándo en la hora de Uruguay', () => {
    const ahora = new Date('2026-12-21T23:00:00Z') // 20:00 en Montevideo
    expect(cuando('2026-12-21T14:05:00Z', ahora)).toBe('hoy 11:05')
    expect(cuando('2026-12-20T21:20:00Z', ahora)).toBe('ayer 18:20')
    expect(cuando('2026-12-18T12:10:00Z', ahora)).toMatch(/18\/12 09:10$/)
  })

  it('arma las fechas de bajo el título', () => {
    const ahora = new Date('2026-12-21T23:00:00Z')
    expect(fechaDeLaNota('2026-12-21T14:30:00Z', ahora)).toBe('21/12 11:30')
    expect(fechaDeLaNota('2025-03-02T14:30:00Z', ahora)).toBe('02/03/2025 11:30')
    expect(haceCuanto('2026-12-21T22:58:00Z', ahora)).toBe('hace 2 min')
    expect(haceCuanto('2026-12-21T22:59:40Z', ahora)).toBe('hace un momento')
  })
})
