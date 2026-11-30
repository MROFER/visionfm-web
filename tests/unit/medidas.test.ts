import type { PayloadRequest } from 'payload'
import { describe, expect, it } from 'vitest'

import { medidasExactas } from '@/base/fields/medidas'

// Una imagen ya guardada que no mide justo lo pedido no traba guardar el resto del formulario
// (30/11/2026: en el demo no se podía cambiar la dirección de Cinevisión por el carrusel).
const medios: Record<number, { width: number; height: number }> = {
  1: { width: 600, height: 600 },
  2: { width: 390, height: 240 },
}
const req = {
  payload: { findByID: async ({ id }: { id: number }) => medios[id] ?? null },
} as unknown as PayloadRequest
const validar = medidasExactas(390, 240)

describe('medidasExactas', () => {
  it('rechaza una imagen nueva con otras medidas', async () => {
    expect(await validar(1, { req })).toBe('La imagen tiene que medir 390×240 px; esta mide 600×600.')
    expect(await validar(1, { req, previousValue: 2 })).toMatch(/600×600/)
  })
  it('acepta una imagen nueva con las medidas justas', async () => {
    expect(await validar(2, { req })).toBe(true)
  })
  it('no vuelve a revisar la imagen que ya estaba guardada', async () => {
    expect(await validar(1, { req, previousValue: 1 })).toBe(true)
    expect(await validar({ id: 1 }, { req, previousValue: { id: 1 } })).toBe(true)
  })
  it('sigue pidiendo la imagen si es obligatoria', async () => {
    expect(await validar(null, { req, required: true })).toBe('Obligatorio.')
  })
})
