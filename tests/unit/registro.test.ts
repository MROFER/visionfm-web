import type { CollectionAfterChangeHook, Config } from 'payload'
import { describe, expect, it } from 'vitest'

import { conRegistroDeActividad, diferencias, VALOR_OCULTO } from '@/base/registro'

describe('diferencias', () => {
  it('de un campo oculto anota que cambió, pero no su valor', () => {
    const antes = { estado: 'reservada', comprador: { nombre: 'Ana', email: 'ana@ejemplo.uy' } }
    const despues = { estado: 'pagada', comprador: { nombre: 'Ana', email: 'ana2@ejemplo.uy' } }
    const cambios = diferencias(antes, despues, ['comprador'])
    expect(cambios.campos).toEqual(['estado', 'comprador'])
    expect(cambios.antes).toEqual({ estado: 'reservada', comprador: VALOR_OCULTO })
    expect(cambios.despues).toEqual({ estado: 'pagada', comprador: VALOR_OCULTO })
    expect(JSON.stringify(cambios)).not.toMatch(/Ana|ejemplo\.uy/)
  })

  it('sin campos ocultos copia los valores como siempre', () => {
    expect(diferencias({ orden: 5 }, { orden: 6 }).despues).toEqual({ orden: 6 })
  })
})

describe('conRegistroDeActividad', () => {
  const config = (custom?: Record<string, unknown>) =>
    conRegistroDeActividad({
      collections: [{ slug: 'ordenes', fields: [], custom }],
      globals: [{ slug: 'ajustesVenta', fields: [], custom }],
    } as unknown as Config)

  it('se saltea lo que pide no registrarse', () => {
    const sinRegistro = config({ registroActividad: false })
    expect(sinRegistro.collections?.[0].hooks?.afterChange).toBeUndefined()
    expect(sinRegistro.globals?.[0].hooks?.afterChange).toBeUndefined()
    const conRegistro = config()
    expect(conRegistro.collections?.[0].hooks?.afterChange).toHaveLength(1)
    expect(conRegistro.globals?.[0].hooks?.afterChange).toHaveLength(1)
  })

  it('nombra el documento con el campo pedido y no copia los datos del comprador', async () => {
    const final = config({ registroActividad: { titulo: 'numero', ocultos: ['comprador'] } })
    const coleccion = final.collections![0]
    const alCambiar = coleccion.hooks!.afterChange![0] as CollectionAfterChangeHook
    const guardado: Record<string, unknown>[] = []
    const req = {
      headers: new Headers(),
      user: { id: 7 },
      payload: { create: async ({ data }: { data: Record<string, unknown> }) => guardado.push(data) },
    }
    const doc = { id: 3, numero: 'VFM-0003', nombre: 'Ana', comprador: { email: 'ana@ejemplo.uy' } }
    await alCambiar({
      collection: coleccion,
      doc,
      previousDoc: { ...doc, comprador: { email: 'vieja@ejemplo.uy' } },
      operation: 'update',
      req,
      context: {},
    } as never)
    expect(guardado).toHaveLength(1)
    expect(guardado[0].resumen).toBe('ordenes · "VFM-0003"')
    expect(guardado[0].campos).toEqual(['comprador'])
    expect(JSON.stringify(guardado[0])).not.toMatch(/Ana|ejemplo\.uy/)
  })
})
