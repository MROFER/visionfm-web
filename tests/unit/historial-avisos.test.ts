import type { Payload, TypedUser } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import type { Aviso } from '@/sitio/admin/panel/avisos'
import { registrarAvisos } from '@/sitio/admin/panel/historial'

const aviso = (clave: string): Aviso => ({
  clave,
  area: 'mensajes',
  antes: 'Mensaje nuevo de',
  destacado: 'Ana',
  etiqueta: 'Mensajes',
  fecha: '2026-12-01T10:00:00.000Z',
  href: '/admin/collections/mensajes/1',
})

function payloadFalso(abiertos: { id: number; clave: string }[]) {
  return {
    find: vi.fn().mockResolvedValue({ docs: abiertos }),
    create: vi.fn().mockResolvedValue({}),
    update: vi.fn().mockResolvedValue({}),
    logger: { warn: vi.fn() },
  }
}

const usuario = { id: 7 } as TypedUser
const ahora = new Date('2026-12-04T12:00:00.000Z')

describe('historial de avisos', () => {
  it('anota los nuevos y marca como resueltos los que ya no están pendientes', async () => {
    const payload = payloadFalso([
      { id: 1, clave: 'mensaje-1' },
      { id: 2, clave: 'mensaje-2' },
    ])
    await registrarAvisos(payload as unknown as Payload, usuario, [aviso('mensaje-1'), aviso('mensaje-3')], ahora)

    expect(payload.create).toHaveBeenCalledTimes(1)
    expect(payload.create.mock.calls[0][0].data).toMatchObject({ usuario: 7, clave: 'mensaje-3', destacado: 'Ana' })
    expect(payload.update).toHaveBeenCalledTimes(1)
    expect(payload.update.mock.calls[0][0]).toMatchObject({ id: 2, data: { resuelto: ahora.toISOString() } })
  })

  it('no escribe nada si lo pendiente no cambió', async () => {
    const payload = payloadFalso([{ id: 1, clave: 'mensaje-1' }])
    await registrarAvisos(payload as unknown as Payload, usuario, [aviso('mensaje-1')], ahora)
    expect(payload.create).not.toHaveBeenCalled()
    expect(payload.update).not.toHaveBeenCalled()
  })

  it('si falla, avisa en el log y no corta la página', async () => {
    const payload = payloadFalso([])
    payload.find.mockRejectedValue(new Error('sin base'))
    await expect(registrarAvisos(payload as unknown as Payload, usuario, [], ahora)).resolves.toBeUndefined()
    expect(payload.logger.warn).toHaveBeenCalled()
  })
})
