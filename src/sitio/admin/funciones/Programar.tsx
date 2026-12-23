import type { AdminViewServerProps } from 'payload'

import { funcionesEntre } from '../../cinevision/ocupacion'
import { DESFASAJE, lunesActual } from '../../cinevision/semana'
import { diaEnMontevideo, sumarDias } from '../../publicidad/fechas'
import { ProgramarCliente, type PeliculaProgramar } from './ProgramarCliente'

// Para Copiar una semana y la vista previa: dos meses para atrás y seis para adelante
const SEMANAS_ATRAS = 8
const SEMANAS_ADELANTE = 26

/**
 * Programar funciones en tres pasos (boceto del 22/12/2026): se elige la película, se suma una fila por
 * función y se revisan junto a las que ya están antes de publicar. Al final, aparte, Copiar una semana.
 */
export async function Programar({ initPageResult, searchParams }: AdminViewServerProps) {
  const { req, permissions } = initPageResult
  const { payload, user } = req
  const admin = payload.config.routes.admin
  const api = `${payload.config.serverURL ?? ''}${payload.config.routes.api}/funciones`
  if (!user || user.collection !== 'usuarios') return null
  if (!permissions?.collections?.funciones?.create) {
    return (
      <div className="gutter--left gutter--right pf">
        <header className="list-header">
          <h1 className="list-header__title">Programar funciones</h1>
        </header>
        <p className="pf-bajada">Tu usuario no puede crear funciones.</p>
      </div>
    )
  }

  const { docs } = await payload.find({
    collection: 'peliculas',
    select: {
      titulo: true,
      duracion: true,
      idiomas: true,
      formatos: true,
      createdAt: true,
      afiche: true,
    },
    // El afiche chico, para elegir la película viéndola (22/12/2026)
    populate: { medios: { url: true, sizes: true } },
    sort: '-createdAt',
    depth: 1,
    draft: true,
    limit: 300,
    pagination: false,
    user,
    overrideAccess: false,
  })
  const peliculas: PeliculaProgramar[] = docs.map((p) => ({
    id: p.id,
    titulo: p.titulo,
    duracion: p.duracion,
    idiomas: (p.idiomas ?? []) as string[],
    formatos: (p.formatos ?? []) as string[],
    cargada: diaEnMontevideo(p.createdAt),
    afiche:
      p.afiche && typeof p.afiche === 'object'
        ? (p.afiche.sizes?.w320?.url ?? p.afiche.url ?? null)
        : null,
  }))

  const hoy = diaEnMontevideo(new Date())
  const lunes = lunesActual()
  const desde = Date.parse(`${sumarDias(lunes, -7 * SEMANAS_ATRAS)}T00:00:00${DESFASAJE}`)
  const hasta = Date.parse(`${sumarDias(lunes, 7 * SEMANAS_ADELANTE)}T00:00:00${DESFASAJE}`)
  const existentes = await funcionesEntre(req, desde, hasta)

  const texto = (k: string) =>
    typeof searchParams?.[k] === 'string' ? (searchParams[k] as string) : ''
  const elegida = Number(searchParams?.pelicula)
  const semanaCopia = texto('copiar') || undefined
  // "Duplicar en otros días" desde una función: la misma hora los seis días siguientes
  const diaBase = texto('desde')
  const hora = texto('hora')
  const duplicar =
    /^\d{4}-\d{2}-\d{2}$/.test(diaBase) && /^([01]\d|2[0-3]):[0-5]\d$/.test(hora)
      ? { desde: diaBase, hora, idioma: texto('idioma'), formato: texto('formato') }
      : undefined

  return (
    <ProgramarCliente
      peliculas={peliculas}
      existentes={existentes.map((f) => ({ ...f, id: Number(f.id) }))}
      hoy={hoy}
      semanas={Array.from({ length: SEMANAS_ATRAS + SEMANAS_ADELANTE }, (_, i) =>
        sumarDias(lunes, 7 * (i - SEMANAS_ATRAS)),
      )}
      api={api}
      admin={admin}
      inicial={{
        pelicula: peliculas.some((p) => p.id === elegida) ? elegida : undefined,
        copiar: semanaCopia && /^\d{4}-\d{2}-\d{2}$/.test(semanaCopia) ? semanaCopia : undefined,
        duplicar,
      }}
    />
  )
}
