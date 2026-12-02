import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import type { Noticia } from '@/payload-types'

// Portada: la nota destacada va sola, o se elige entre las publicadas
let payload: Payload
let publicada: Noticia
let borrador: Noticia

const leer = () => payload.findGlobal({ slug: 'portada', depth: 0 })
const guardar = (data: Record<string, unknown>) => payload.updateGlobal({ slug: 'portada', data })

beforeAll(async () => {
  payload = await getPayload({ config })
  vi.stubGlobal('fetch', vi.fn(async () => new Response('{}')))
  for (const c of ['noticias', 'medios', 'usuarios', 'secciones'] as const) {
    await payload.delete({ collection: c, where: { id: { exists: true } }, overrideAccess: true })
  }
  const editor = await payload.create({
    collection: 'usuarios',
    data: { nombre: 'Editora', email: 'portada@prueba.uy', password: 'Clave-de-prueba-123', rol: 'periodista' },
  })
  const seccion = await payload.create({ collection: 'secciones', data: { nombre: 'Locales', slug: '', orden: 1 } })
  const png = await sharp({ create: { width: 32, height: 32, channels: 3, background: '#000' } }).png().toBuffer()
  const foto = await payload.create({
    collection: 'medios',
    data: { alt: 'Prueba' },
    file: { data: png, mimetype: 'image/png', name: 'portada.png', size: png.length },
  })
  const base: Partial<Noticia> = {
    bajada: 'Una bajada de prueba con el largo suficiente para pasar la validación de ochenta caracteres.',
    cuerpo: {
      root: {
        type: 'root',
        format: '',
        indent: 0,
        version: 1,
        direction: null,
        children: [
          {
            type: 'paragraph',
            version: 1,
            children: [{ type: 'text', text: 'Texto.', format: 0, style: '', mode: 'normal', detail: 0, version: 1 }],
          },
        ],
      },
    },
    foto: foto.id,
    seccion: seccion.id,
    estadoEditorial: 'borrador',
    slug: '',
  }
  publicada = await payload.create({
    collection: 'noticias',
    data: { ...base, titulo: 'Publicada', _status: 'published' } as Noticia,
    user: editor,
  })
  borrador = await payload.create({
    collection: 'noticias',
    data: { ...base, titulo: 'Borrador' } as Noticia,
    draft: true,
  })
  await guardar({ notaDestacada: null })
})

afterAll(async () => {
  await guardar({ notaDestacada: null })
  await payload.delete({ collection: 'noticias', where: { id: { exists: true } }, overrideAccess: true })
  vi.unstubAllGlobals()
})

describe('nota destacada de la portada', () => {
  it('el modo se puede cambiar en el panel (Payload deja los virtuales de solo lectura)', () => {
    const ficha = payload.config.globals.find((g) => g.slug === 'portada')
    const modo = ficha?.fields.find((f) => 'name' in f && f.name === 'modoNota')
    expect((modo?.admin as { readOnly?: boolean } | undefined)?.readOnly).toBe(false)
  })

  it('sin nota elegida, el panel la muestra en automática', async () => {
    expect((await leer()).modoNota).toBe('automatica')
  })

  it('se puede elegir una nota publicada', async () => {
    await guardar({ modoNota: 'elegir', notaDestacada: publicada.id })
    const portada = await leer()
    expect(portada.notaDestacada).toBe(publicada.id)
    expect(portada.modoNota).toBe('elegir')
  })

  it('volver a automática suelta la nota elegida', async () => {
    await guardar({ modoNota: 'automatica', notaDestacada: publicada.id })
    const portada = await leer()
    expect(portada.notaDestacada).toBeFalsy()
    expect(portada.modoNota).toBe('automatica')
  })

  it('un borrador no se puede destacar', async () => {
    await expect(guardar({ modoNota: 'elegir', notaDestacada: borrador.id })).rejects.toThrow()
  })

  it('elegir sin nota no se guarda', async () => {
    await expect(guardar({ modoNota: 'elegir', notaDestacada: null })).rejects.toThrow()
  })

  it('el modo no se guarda en la base: sin él se respeta la nota que llega', async () => {
    await guardar({ notaDestacada: publicada.id })
    expect((await leer()).notaDestacada).toBe(publicada.id)
  })
  it('quitar la nota por la API la deja en automática', async () => {
    await guardar({ notaDestacada: null })
    expect((await leer()).modoNota).toBe('automatica')
  })
})
