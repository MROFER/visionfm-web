import { unstable_cache } from 'next/cache'

import type { Equipo } from '@/payload-types'
import { aImagen, type Imagen } from './formas'
import { payload } from './index'

// Lecturas de la página Institucional: textos, historia y equipo.

const publico = { overrideAccess: false } as const

export const obtenerInstitucional = unstable_cache(
  async () => {
    const p = await payload()
    // Profundidad 1: las fotos de archivo de los textos de Quiénes somos llegan con su imagen
    const g = await p.findGlobal({ slug: 'institucional', depth: 1, ...publico })
    return {
      fraseQuienesSomos: g.fraseQuienesSomos || null,
      quienesSomos: g.quienesSomos ?? null,
      secciones: (g.seccionesQuienesSomos ?? []).map(({ id, etiqueta, titulo, texto, agregado }) => ({
        id: id ?? etiqueta,
        etiqueta,
        titulo,
        texto: texto ?? null,
        agregado: agregado ?? null,
      })),
      pilares: (g.pilares ?? []).map(({ titulo, texto }) => ({ titulo, texto: texto ?? '' })),
      cierreQuienesSomos: g.cierreQuienesSomos || null,
      hitos: (g.hitos ?? []).map(({ anio, titulo, texto }) => ({ anio, titulo, texto: texto ?? '' })),
      serParte: g.serParte ?? null,
      tuMusica: g.tuMusica ?? null,
      publicidad: g.publicidad ?? null,
      /** Se descarga desde /api/kit-comercial */
      hayKitComercial: Boolean(g.kitComercial),
    }
  },
  ['institucional'],
  { tags: ['institucional'] },
)

export type Integrante = {
  id: number
  nombre: string
  rol: string
  foto: Imagen | null
  /** Lo que se lee en su ficha */
  bio?: string
  /** Los programas activos que conduce: salen del campo Conductores de cada programa */
  programas?: { nombre: string }[]
  /** Una frase suya, entre comillas */
  frase?: string
  /** Columnistas: cada cuánto y qué día */
  frecuencia?: 'semanal' | 'mensual'
  dia?: NonNullable<Equipo['dia']>
}
export type GrupoEquipo = Equipo['grupo']

/**
 * Todo el equipo, agrupado y en el orden que le dio la radio, con los programas que conduce cada uno (ficha del
 * 17/12/2026). Cada persona se carga una sola vez: si además de su puesto conduce, sus programas lo dicen.
 */
export const obtenerEquipo = unstable_cache(
  async () => {
    const p = await payload()
    const [{ docs }, { docs: programas }] = await Promise.all([
      p.find({
        collection: 'equipo',
        sort: 'orden',
        limit: 200,
        depth: 1,
        select: { nombre: true, rol: true, grupo: true, foto: true, bio: true, frase: true, frecuencia: true, dia: true },
        ...publico,
      }),
      p.find({
        collection: 'programas',
        where: { activo: { equals: true } },
        sort: 'nombre',
        limit: 200,
        depth: 0,
        select: { nombre: true, conductores: true },
        ...publico,
      }),
    ])
    const conduce = new Map<number, { nombre: string }[]>()
    for (const pr of programas) {
      for (const c of pr.conductores ?? []) {
        const id = typeof c === 'number' ? c : c.id
        conduce.set(id, [...(conduce.get(id) ?? []), { nombre: pr.nombre }])
      }
    }
    const grupos: Record<GrupoEquipo, Integrante[]> = {
      direccion: [],
      'produccion-general': [],
      conduccion: [],
      columnistas: [],
      tecnico: [],
    }
    for (const e of docs) {
      grupos[e.grupo]?.push({
        id: e.id,
        nombre: e.nombre,
        rol: e.rol,
        foto: aImagen(e.foto),
        bio: e.bio || undefined,
        programas: conduce.get(e.id),
        frase: e.frase || undefined,
        frecuencia: e.frecuencia ?? undefined,
        dia: e.dia ?? undefined,
      })
    }
    return grupos
  },
  ['equipo'],
  // Los cambios en Equipo y en Programas refrescan esta etiqueta (src/sitio/cache/mapa.ts)
  { tags: ['institucional'] },
)
