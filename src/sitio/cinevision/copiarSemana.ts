import type { Endpoint, Payload, PayloadRequest } from 'payload'

import type { Funcione } from '@/payload-types'
import { tienePermiso, type UsuarioConPermisos } from '@/base/permisos'
import { sumarDias } from '../publicidad/fechas'
import { type FuncionACopiar, funcionesACopiar, lunesDe, rangoSemana } from './semana'

const idDe = (ref: unknown) =>
  (ref && typeof ref === 'object' ? (ref as { id: number | string }).id : ref) as number | string

async function funcionesDeLaSemana(payload: Payload, lunes: string, req?: PayloadRequest) {
  const { desde, hasta } = rangoSemana(lunes)
  const { docs } = await payload.find({
    collection: 'funciones',
    where: {
      and: [{ fechaHora: { greater_than_equal: desde } }, { fechaHora: { less_than: hasta } }],
    },
    sort: 'fechaHora',
    limit: 0,
    depth: 0,
    pagination: false,
    req,
  })
  return docs.map((f) => ({
    pelicula: idDe(f.pelicula),
    fechaHora: f.fechaHora,
    idioma: f.idioma,
    formato: f.formato,
    sala: f.sala == null ? null : idDe(f.sala),
    listaPrecios: f.listaPrecios == null ? null : idDe(f.listaPrecios),
  })) satisfies FuncionACopiar[]
}

/**
 * Las salas y listas de precios en uso. La copia lleva la misma sala y la misma lista que la función
 * original solo si siguen en uso; si no, va sin ellas y se elige sola, como una función nueva.
 */
async function enUso(payload: Payload, coleccion: 'salas' | 'listasPrecios', req?: PayloadRequest) {
  if (!payload.collections[coleccion]) return new Set<string>()
  const { docs } = await payload.find({
    collection: coleccion,
    where: { enUso: { equals: true } },
    depth: 0,
    limit: 0,
    pagination: false,
    select: { enUso: true },
    req,
  })
  return new Set(docs.map((d) => String(d.id)))
}

const semanasEntre = (desde: string, a: string) =>
  Math.round((Date.parse(`${a}T12:00:00Z`) - Date.parse(`${desde}T12:00:00Z`)) / (7 * 86_400_000))

/**
 * Copia las funciones de la semana `desde` a la semana `a` y, si `veces` es más de uno, también a las
 * que siguen. Las que ya existen se saltean, las que ya no son válidas (por ejemplo, la película dejó de
 * estar doblada) quedan afuera y las que se superponen con otra publicada quedan en borrador.
 */
export async function copiarSemana(req: PayloadRequest, desde: string, a: string, veces = 1) {
  const { payload } = req
  const [anteriores, salas, listas] = await Promise.all([
    funcionesDeLaSemana(payload, desde, req),
    enUso(payload, 'salas', req),
    enUso(payload, 'listasPrecios', req),
  ])
  const origen = anteriores.map(({ sala, listaPrecios, ...f }) => ({
    ...f,
    ...(sala != null && salas.has(String(sala)) && { sala: Number(sala) }),
    ...(listaPrecios != null &&
      listas.has(String(listaPrecios)) && { listaPrecios: Number(listaPrecios) }),
  }))

  let creadas = 0
  let borradores = 0
  let intentadas = 0
  const errores: string[] = []
  for (let k = 0; k < veces; k++) {
    const destino = sumarDias(a, 7 * k)
    const existentes = await funcionesDeLaSemana(payload, destino, req)
    const nuevas = funcionesACopiar(origen, existentes, semanasEntre(desde, destino))
    intentadas += origen.length
    for (const f of nuevas) {
      try {
        const doc = await payload.create({
          collection: 'funciones',
          data: { ...f, pelicula: Number(f.pelicula) } as Pick<
            Funcione,
            'pelicula' | 'fechaHora' | 'idioma' | 'formato' | 'sala' | 'listaPrecios'
          >,
          overrideAccess: false,
          user: req.user,
          req,
        })
        creadas++
        if (doc.borrador) borradores++
      } catch (err) {
        errores.push((err as Error).message)
      }
    }
  }
  return { creadas, borradores, omitidas: intentadas - creadas, errores }
}

/** Copia a la semana de `lunes` las funciones de la semana anterior. */
export const copiarSemanaAnterior = (req: PayloadRequest, lunes: string) =>
  copiarSemana(req, sumarDias(lunes, -7), lunes)

const FECHA = /^\d{4}-\d{2}-\d{2}$/

/**
 * POST /cms-api/funciones/copiar-semana { semana: 'AAAA-MM-DD' } (cualquier día de la semana destino).
 * Con `desde` copia esa semana en vez de la anterior, y con `veces` (hasta 5) repite en las que siguen.
 */
export const endpointCopiarSemana: Endpoint = {
  path: '/copiar-semana',
  method: 'post',
  handler: async (req) => {
    if (!tienePermiso(req.user as unknown as UsuarioConPermisos, 'cinevision', 'crear')) {
      return Response.json({ error: 'Sin permiso.' }, { status: 403 })
    }
    const cuerpo = (await req.json?.().catch(() => ({}))) as {
      semana?: string
      desde?: string
      veces?: number
    }
    if (!cuerpo?.semana || !FECHA.test(cuerpo.semana)) {
      return Response.json({ error: 'Indicá la semana como AAAA-MM-DD.' }, { status: 400 })
    }
    if (cuerpo.desde !== undefined && !FECHA.test(cuerpo.desde)) {
      return Response.json({ error: 'Indicá la semana a copiar como AAAA-MM-DD.' }, { status: 400 })
    }
    const a = lunesDe(cuerpo.semana)
    const desde = cuerpo.desde ? lunesDe(cuerpo.desde) : sumarDias(a, -7)
    if (desde === a) {
      return Response.json({ error: 'Elegí dos semanas distintas.' }, { status: 400 })
    }
    const veces = Math.min(5, Math.max(1, Math.floor(Number(cuerpo.veces) || 1)))
    const resultado = await copiarSemana(req, desde, a, veces)
    return Response.json(resultado)
  },
}
