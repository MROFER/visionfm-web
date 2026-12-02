import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { Pelicula } from '@/payload-types'

// Portada de Cinevisión: la película destacada del Inicio va sola, o se elige entre las que están en cartelera
let payload: Payload
let enCartelera: Pelicula
let sinFunciones: Pelicula
let borrador: Pelicula

const leer = () => payload.findGlobal({ slug: 'portada-cinevision', depth: 0 })
const guardar = (data: Record<string, unknown>) =>
  payload.updateGlobal({ slug: 'portada-cinevision', data })

beforeAll(async () => {
  payload = await getPayload({ config })
  await guardar({ peliculaDestacada: null })
  await payload.delete({ collection: 'funciones', where: { id: { exists: true } } })
  const png = await sharp({ create: { width: 60, height: 90, channels: 3, background: '#333' } })
    .png()
    .toBuffer()
  const afiche = await payload.create({
    collection: 'medios',
    data: { alt: 'Afiche' },
    file: { data: png, mimetype: 'image/png', name: 'afiche-portada-cine.png', size: png.length },
  })
  const pelicula = (titulo: string, _status: 'published' | 'draft') =>
    payload.create({
      collection: 'peliculas',
      draft: _status === 'draft',
      data: {
        titulo: `${titulo} ${Date.now()}`,
        slug: '',
        genero: 'Drama',
        duracion: 100,
        calificacion: 'atp',
        idiomas: ['subtitulada'],
        formatos: ['2d'],
        sinopsis: 'Prueba.',
        afiche: afiche.id,
        _status,
      },
    })
  enCartelera = await pelicula('En cartelera', 'published')
  sinFunciones = await pelicula('Sin funciones', 'published')
  borrador = await pelicula('Borrador', 'draft')
  const manana = new Date(Date.now() + 24 * 3600_000).toISOString()
  for (const p of [enCartelera, borrador]) {
    await payload.create({
      collection: 'funciones',
      data: { pelicula: p.id, fechaHora: manana, idioma: 'subtitulada', formato: '2d' },
    })
  }
})

afterAll(async () => {
  await guardar({ peliculaDestacada: null })
  await payload.delete({ collection: 'funciones', where: { id: { exists: true } } })
  for (const p of [enCartelera, sinFunciones, borrador]) {
    if (p) await payload.delete({ collection: 'peliculas', id: p.id })
  }
})

describe('película destacada de Cinevisión', () => {
  it('el modo se puede cambiar en el panel (Payload deja los virtuales de solo lectura)', () => {
    const ficha = payload.config.globals.find((g) => g.slug === 'portada-cinevision')
    const modo = ficha?.fields.find((f) => 'name' in f && f.name === 'modoPelicula')
    expect((modo?.admin as { readOnly?: boolean } | undefined)?.readOnly).toBe(false)
  })

  it('sin película elegida, el panel la muestra en automática', async () => {
    expect((await leer()).modoPelicula).toBe('automatica')
  })

  it('se puede elegir una película publicada que está en cartelera', async () => {
    await guardar({ modoPelicula: 'elegir', peliculaDestacada: enCartelera.id })
    const portada = await leer()
    expect(portada.peliculaDestacada).toBe(enCartelera.id)
    expect(portada.modoPelicula).toBe('elegir')
  })

  it('volver a automática suelta la película elegida', async () => {
    await guardar({ modoPelicula: 'automatica' })
    const portada = await leer()
    expect(portada.peliculaDestacada).toBeFalsy()
    expect(portada.modoPelicula).toBe('automatica')
  })

  it('una película sin funciones esta semana no se puede elegir', async () => {
    await expect(
      guardar({ modoPelicula: 'elegir', peliculaDestacada: sinFunciones.id }),
    ).rejects.toThrow()
  })

  it('un borrador no se puede elegir aunque tenga funciones', async () => {
    await expect(guardar({ modoPelicula: 'elegir', peliculaDestacada: borrador.id })).rejects.toThrow()
  })

  it('elegir sin película no se guarda', async () => {
    await expect(guardar({ modoPelicula: 'elegir', peliculaDestacada: null })).rejects.toThrow()
  })

  it('si la elegida sale de cartelera, la ficha se sigue pudiendo guardar', async () => {
    await guardar({ modoPelicula: 'elegir', peliculaDestacada: enCartelera.id })
    await payload.delete({ collection: 'funciones', where: { pelicula: { equals: enCartelera.id } } })
    await expect(guardar({})).resolves.toBeTruthy()
    expect((await leer()).peliculaDestacada).toBe(enCartelera.id)
  })
})
