import type { Endpoint } from 'payload'

import type { Funcione } from '@/payload-types'
import { tienePermiso, type UsuarioConPermisos } from '@/base/permisos'
import { esLaMisma, instante } from './superposicion'
import { funcionesEntre } from './ocupacion'

type Pedida = { fecha?: unknown; hora?: unknown; idioma?: unknown; formato?: unknown }

const MAXIMO = 60
const DIA = /^\d{4}-\d{2}-\d{2}$/
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/

/**
 * POST /cms-api/funciones/programar { pelicula, funciones: [{ fecha, hora, idioma, formato }] }
 * Crea varias funciones de una película de una vez, de la más temprana a la más tarde. Las que ya existen
 * (misma película a la misma hora) se saltean, y las que se superponen con otra publicada quedan en borrador.
 */
export const endpointProgramar: Endpoint = {
  path: '/programar',
  method: 'post',
  handler: async (req) => {
    if (!tienePermiso(req.user as unknown as UsuarioConPermisos, 'cinevision', 'crear')) {
      return Response.json({ error: 'Sin permiso.' }, { status: 403 })
    }
    const cuerpo = (await req.json?.().catch(() => ({}))) as {
      pelicula?: unknown
      funciones?: Pedida[]
    }
    const pelicula = Number(cuerpo?.pelicula)
    const pedidas = Array.isArray(cuerpo?.funciones) ? cuerpo.funciones : []
    if (!pelicula || !pedidas.length) {
      return Response.json(
        { error: 'Elegí la película y sumá al menos una función.' },
        { status: 400 },
      )
    }
    if (pedidas.length > MAXIMO) {
      return Response.json(
        { error: `Se pueden crear hasta ${MAXIMO} funciones de una vez.` },
        { status: 400 },
      )
    }
    const validas = pedidas.filter(
      (f) =>
        typeof f.fecha === 'string' &&
        DIA.test(f.fecha) &&
        typeof f.hora === 'string' &&
        HORA.test(f.hora) &&
        typeof f.idioma === 'string' &&
        typeof f.formato === 'string',
    ) as { fecha: string; hora: string; idioma: string; formato: string }[]
    if (validas.length !== pedidas.length) {
      return Response.json({ error: 'Hay funciones sin fecha u hora.' }, { status: 400 })
    }

    const nuevas = validas
      .map((f) => ({ ...f, pelicula, inicio: instante(f.fecha, f.hora) }))
      .sort((a, b) => a.inicio - b.inicio)
    const existentes = await funcionesEntre(
      req,
      nuevas[0].inicio,
      nuevas[nuevas.length - 1].inicio + 1,
    )

    let creadas = 0
    let borradores = 0
    let salteadas = 0
    const errores: string[] = []
    const hechas: { pelicula: number; inicio: number }[] = []
    for (const f of nuevas) {
      if (existentes.some((e) => esLaMisma(f, e)) || hechas.some((e) => esLaMisma(f, e))) {
        salteadas++
        continue
      }
      try {
        const doc = await req.payload.create({
          collection: 'funciones',
          data: {
            pelicula,
            fechaHora: new Date(f.inicio).toISOString(),
            idioma: f.idioma,
            formato: f.formato,
          } as Pick<Funcione, 'pelicula' | 'fechaHora' | 'idioma' | 'formato'>,
          overrideAccess: false,
          user: req.user,
          req,
        })
        hechas.push(f)
        creadas++
        if (doc.borrador) borradores++
      } catch (err) {
        errores.push((err as Error).message)
      }
    }
    return Response.json({ creadas, borradores, salteadas, errores })
  },
}
