import type { Payload, TypedUser } from 'payload'

import { diaEnMontevideo, sumarDias } from '@/sitio/publicidad/fechas'

import { diasHasta, haceCuanto } from '../panel/avisos'

/** Las claves de los íconos del menú que usan los pendientes */
export type IconoPendiente = 'noticias' | 'publi' | 'cine' | 'mensajes'

export type Pendiente = {
  clave: string
  icono: IconoPendiente
  titulo: string
  detalle: string
  href: string
}

export type NotaDelDia = {
  titulo: string
  fecha: string
  foto?: string
  publicada: string
  seccion?: string
  href: string
}

export type DatosInicio = {
  titular: string
  pendientes: Pendiente[]
  resueltasAyer: number
  hoy: { titulo: string; lineas: { icono: 'cine' | 'publi' | 'noticias'; texto: string }[]; nota?: NotaDelDia }
  revision: { pendientes: number; espera?: string; revisadasHoy: number; href: string } | null
  clics: { hoy: (number | null)[]; ayer: number[]; total: number; totalAyer: number } | null
}

const HORA = 60 * 60 * 1000
/** Uruguay no cambia la hora desde 2015: el día empieza a las 03:00 UTC */
export const inicioDelDia = (dia: string) => new Date(`${dia}T03:00:00.000Z`)

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]
const NUMEROS = ['Nada', 'Una cosa', 'Dos cosas', 'Tres cosas', 'Cuatro cosas', 'Cinco cosas']

/** "Cuatro cosas esperan por vos", "Una cosa espera por vos", "Nada espera por vos" */
export function titularPendientes(n: number) {
  const cuantas = NUMEROS[n] ?? `${n} cosas`
  return `${cuantas} ${n === 1 || n === 0 ? 'espera' : 'esperan'} por vos`
}

/** Lunes de la semana que viene, como AAAA-MM-DD (en Montevideo) */
export function lunesQueViene(hoy: string) {
  const dia = new Date(`${hoy}T12:00:00.000Z`).getUTCDay()
  return sumarDias(hoy, ((8 - dia) % 7) || 7)
}

const hhmm = (fecha: string) =>
  new Date(fecha).toLocaleTimeString('es-UY', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'America/Montevideo',
  })

/** "Río abajo a las 19:00 y 21:30", o un resumen si hay varias películas */
export function textoFunciones(funciones: { pelicula: string; fechaHora: string }[]) {
  if (!funciones.length) return 'Cinevisión: hoy no hay funciones'
  const pelis = [...new Set(funciones.map((f) => f.pelicula))]
  if (pelis.length === 1) {
    const horas = funciones.map((f) => hhmm(f.fechaHora))
    const lista = horas.length > 1 ? `${horas.slice(0, -1).join(', ')} y ${horas.at(-1)}` : horas[0]
    return `Cinevisión: ${pelis[0]} a las ${lista}`
  }
  return `Cinevisión: ${funciones.length} funciones hoy, la primera a las ${hhmm(funciones[0].fechaHora)}`
}

/** Suma los clics por hora en 12 tramos de dos horas, de 0 a 24 (hora de Montevideo). */
export function enTramos(horas: { hora: string; clics: number }[], dia: string, hasta?: Date) {
  const inicio = inicioDelDia(dia).getTime()
  const tramos: (number | null)[] = Array.from({ length: 12 }, (_, i) =>
    hasta && inicio + i * 2 * HORA > hasta.getTime() ? null : 0,
  )
  for (const h of horas) {
    const i = Math.floor((new Date(h.hora).getTime() - inicio) / (2 * HORA))
    if (i >= 0 && i < 12 && tramos[i] !== null) tramos[i] = (tramos[i] ?? 0) + Number(h.clics)
  }
  return tramos
}

type Registro = { campos?: unknown; antes?: unknown; coleccion?: string | null; accion: string; documentoId?: string | null }

const cambio = (r: Registro, campo: string, de?: string) => {
  const campos = Array.isArray(r.campos) ? (r.campos as string[]) : []
  if (!campos.includes(campo)) return false
  if (de === undefined) return true
  return (r.antes as Record<string, unknown> | null)?.[campo] === de
}

/** Lo que cuenta como resuelto: notas revisadas, mensajes leídos, anuncios renovados y funciones creadas. */
export function esResuelto(r: Registro) {
  switch (r.coleccion) {
    case 'noticias':
      return cambio(r, 'estadoEditorial', 'en-revision')
    case 'mensajes':
      return cambio(r, 'estado', 'nuevo')
    case 'anuncios':
      return r.accion === 'editar' && cambio(r, 'hasta')
    case 'funciones':
      return r.accion === 'crear'
    default:
      return false
  }
}

/**
 * Todo lo del inicio del panel (boceto del panel nuevo). Lo de cada área se busca con los permisos del
 * usuario: si no ve un área, su pendiente no aparece.
 */
export async function datosDelInicio(
  payload: Payload,
  user: TypedUser,
  admin: string,
  puede: (coleccion: string) => boolean,
  ahora = new Date(),
): Promise<DatosInicio> {
  const comun = { user, overrideAccess: false } as const
  const hoy = diaEnMontevideo(ahora)
  const ayer = sumarDias(hoy, -1)
  const lunes = lunesQueViene(hoy)
  const lista = (slug: string, where?: string) =>
    `${admin}/collections/${slug}${where ? `?${where}` : ''}`

  const nada = { docs: [], totalDocs: 0 }
  const [notas, anuncios, funcionesSemana, mensajes, ultimaNota, funcionesHoy, publicados, registro, clics] =
    await Promise.all([
      puede('noticias')
        ? payload.find({
            ...comun,
            collection: 'noticias',
            where: { estadoEditorial: { equals: 'en-revision' } },
            sort: 'updatedAt',
            draft: true,
            depth: 0,
            limit: 1,
            select: { updatedAt: true },
          })
        : nada,
      puede('anuncios')
        ? payload.find({
            ...comun,
            collection: 'anuncios',
            where: {
              and: [
                { hasta: { greater_than_equal: inicioDelDia(hoy).toISOString() } },
                { hasta: { less_than: inicioDelDia(sumarDias(hoy, 8)).toISOString() } },
              ],
            },
            sort: 'hasta',
            depth: 0,
            limit: 1,
            select: { nombre: true, hasta: true },
          })
        : nada,
      puede('funciones')
        ? payload.count({
            ...comun,
            collection: 'funciones',
            where: {
              and: [
                { fechaHora: { greater_than_equal: inicioDelDia(lunes).toISOString() } },
                { fechaHora: { less_than: inicioDelDia(sumarDias(lunes, 7)).toISOString() } },
                // Los borradores no están en la cartelera
                { borrador: { not_equals: true } },
              ],
            },
          })
        : { totalDocs: -1 },
      puede('mensajes')
        ? payload.find({
            ...comun,
            collection: 'mensajes',
            where: { estado: { equals: 'nuevo' } },
            sort: '-createdAt',
            depth: 0,
            limit: 1,
            select: { createdAt: true },
          })
        : nada,
      puede('noticias')
        ? payload.find({
            ...comun,
            collection: 'noticias',
            where: { _status: { equals: 'published' } },
            sort: '-fechaPublicacion',
            depth: 1,
            limit: 1,
            select: { titulo: true, foto: true, seccion: true, autor: true, fechaPublicacion: true },
          })
        : nada,
      puede('funciones')
        ? payload.find({
            ...comun,
            collection: 'funciones',
            where: {
              and: [
                { fechaHora: { greater_than_equal: inicioDelDia(hoy).toISOString() } },
                { fechaHora: { less_than: inicioDelDia(sumarDias(hoy, 1)).toISOString() } },
                { borrador: { not_equals: true } },
              ],
            },
            sort: 'fechaHora',
            depth: 1,
            limit: 20,
            select: { pelicula: true, fechaHora: true },
          })
        : nada,
      puede('anuncios')
        ? payload.count({
            ...comun,
            collection: 'anuncios',
            where: {
              and: [
                { activo: { equals: true } },
                { desde: { less_than_equal: ahora.toISOString() } },
                { hasta: { greater_than_equal: inicioDelDia(hoy).toISOString() } },
              ],
            },
          })
        : { totalDocs: -1 },
      // El registro es de solo lectura para casi todos: se lee del lado del servidor solo para contar
      payload.find({
        collection: 'registroActividad',
        overrideAccess: true,
        where: {
          and: [
            { fecha: { greater_than_equal: inicioDelDia(ayer).toISOString() } },
            { coleccion: { in: ['noticias', 'mensajes', 'anuncios', 'funciones'] } },
            { accion: { in: ['crear', 'editar'] } },
          ],
        },
        depth: 0,
        limit: 2000,
        pagination: false,
        select: { fecha: true, quien: true, coleccion: true, accion: true, campos: true, antes: true, documentoId: true },
      }),
      puede('anunciosClicsHora')
        ? payload.find({
            ...comun,
            collection: 'anunciosClicsHora',
            where: { hora: { greater_than_equal: inicioDelDia(ayer).toISOString() } },
            depth: 0,
            limit: 100,
            pagination: false,
          })
        : null,
    ])

  const pendientes: Pendiente[] = []

  const enRevision = notas.totalDocs
  const espera = notas.docs[0] ? haceCuanto(String(notas.docs[0].updatedAt), ahora.getTime()) : undefined
  if (enRevision > 0) {
    pendientes.push({
      clave: 'notas',
      icono: 'noticias',
      titulo: enRevision === 1 ? 'Una nota para revisar' : `${enRevision} notas para revisar`,
      detalle: enRevision === 1 ? `Espera ${espera}` : `La más vieja espera ${espera}`,
      href: lista('noticias', 'where[estadoEditorial][equals]=en-revision'),
    })
  }

  const porVencer = anuncios.docs[0]
  if (porVencer) {
    const dias = diasHasta(String(porVencer.hasta), new Date(`${hoy}T12:00:00.000Z`))
    const cuando = dias <= 0 ? 'hoy' : dias === 1 ? 'mañana' : `en ${dias} días`
    pendientes.push({
      clave: 'anuncios',
      icono: 'publi',
      titulo:
        anuncios.totalDocs === 1
          ? `Un aviso vence ${cuando}`
          : `${anuncios.totalDocs} avisos vencen esta semana`,
      detalle:
        anuncios.totalDocs === 1
          ? `${porVencer.nombre}: renovar o dar de baja`
          : `El primero, ${porVencer.nombre}, vence ${cuando}`,
      href:
        anuncios.totalDocs === 1
          ? `${admin}/collections/anuncios/${porVencer.id}`
          : lista('anuncios', 'sort=hasta'),
    })
  }

  if (funcionesSemana.totalDocs === 0) {
    const d = new Date(`${lunes}T12:00:00.000Z`)
    pendientes.push({
      clave: 'funciones',
      icono: 'cine',
      titulo: 'Sin funciones la semana que viene',
      detalle: `Programar desde el lunes ${d.getUTCDate()}`,
      href: `${lista('funciones')}/programar`,
    })
  }

  if (mensajes.totalDocs > 0) {
    pendientes.push({
      clave: 'mensajes',
      icono: 'mensajes',
      titulo: mensajes.totalDocs === 1 ? 'Un mensaje sin leer' : `${mensajes.totalDocs} mensajes sin leer`,
      detalle: `${mensajes.totalDocs === 1 ? 'Llegó' : 'El último llegó'} ${haceCuanto(String(mensajes.docs[0].createdAt), ahora.getTime())}`,
      href: lista('mensajes', 'where[estado][equals]=nuevo'),
    })
  }

  const desdeHoy = inicioDelDia(hoy).getTime()
  const entradas = registro.docs as unknown as (Registro & { fecha: string; quien?: number | null })[]
  const resueltasAyer = entradas.filter(
    (r) =>
      String(r.quien) === String(user.id) &&
      new Date(r.fecha).getTime() < desdeHoy &&
      esResuelto(r),
  ).length
  const revisadasHoy = new Set(
    entradas
      .filter((r) => new Date(r.fecha).getTime() >= desdeHoy && r.coleccion === 'noticias' && esResuelto(r))
      .map((r) => r.documentoId),
  ).size

  // Hoy en el sitio
  const lineas: DatosInicio['hoy']['lineas'] = []
  if (puede('funciones')) {
    lineas.push({
      icono: 'cine',
      texto: textoFunciones(
        funcionesHoy.docs.map((f) => ({
          pelicula:
            typeof f.pelicula === 'object' && f.pelicula ? String(f.pelicula.titulo) : 'Cinevisión',
          fechaHora: String(f.fechaHora),
        })),
      ),
    })
  }
  if (publicados.totalDocs >= 0) {
    lineas.push({
      icono: 'publi',
      texto:
        publicados.totalDocs === 1
          ? '1 aviso publicado ahora'
          : `${publicados.totalDocs} avisos publicados ahora`,
    })
  }

  let nota: NotaDelDia | undefined
  const ultima = ultimaNota.docs[0]
  if (ultima) {
    const fecha = new Date(String(ultima.fechaPublicacion ?? ahora))
    const dia = new Date(`${diaEnMontevideo(fecha)}T12:00:00.000Z`)
    const foto = typeof ultima.foto === 'object' && ultima.foto ? ultima.foto : null
    const autor = typeof ultima.autor === 'object' && ultima.autor ? ultima.autor.nombre : null
    nota = {
      titulo: ultima.titulo,
      fecha: `${DIAS[dia.getUTCDay()]} ${dia.getUTCDate()} de ${MESES[dia.getUTCMonth()]}`,
      foto: foto?.sizes?.w640?.url ?? foto?.url ?? undefined,
      publicada: `Publicada${autor ? ` por ${autor}` : ''} · ${haceCuanto(fecha.toISOString(), ahora.getTime())}`,
      seccion:
        typeof ultima.seccion === 'object' && ultima.seccion ? `Sección ${ultima.seccion.nombre}` : undefined,
      href: `${admin}/collections/noticias/${ultima.id}`,
    }
    lineas.unshift({ icono: 'noticias', texto: `Publicada ${nota.publicada.replace(/^Publicada /, '')}` })
  }

  let datosClics: DatosInicio['clics'] = null
  if (clics) {
    const horas = clics.docs.map((d) => ({ hora: String(d.hora), clics: Number(d.clics) }))
    const deHoy = enTramos(horas, hoy, ahora)
    const deAyer = enTramos(horas, ayer).map((v) => v ?? 0)
    datosClics = {
      hoy: deHoy,
      ayer: deAyer,
      total: deHoy.reduce<number>((a, b) => a + (b ?? 0), 0),
      totalAyer: deAyer.reduce((a, b) => a + b, 0),
    }
  }

  return {
    titular: titularPendientes(pendientes.length),
    pendientes,
    resueltasAyer,
    hoy: { titulo: ultima ? `Lo último: ${ultima.titulo}` : 'Todavía no hay notas publicadas', lineas, nota },
    revision: puede('noticias')
      ? {
          pendientes: enRevision,
          espera,
          revisadasHoy,
          href: lista('noticias', 'where[estadoEditorial][equals]=en-revision'),
        }
      : null,
    clics: datosClics,
  }
}

