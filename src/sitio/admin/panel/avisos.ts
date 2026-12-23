import type { Payload, TypedUser } from 'payload'

import { SLUG_CONVERSACION } from '../../collections/ConversacionNotas'
import { esNuevoPara } from '../../conversacion/conversacion'

/** Área del menú a la que lleva cada aviso (las claves de AREAS en areas.ts). */
export type AreaAviso = 'noticias' | 'publi' | 'mensajes'

export type Aviso = {
  clave: string
  area: AreaAviso
  /** Lo que pasó, con el nombre del contenido aparte para mostrarlo resaltado */
  antes: string
  destacado?: string
  despues?: string
  etiqueta: string
  /** Desde cuándo está pendiente: decide si es nuevo para el usuario */
  fecha: string
  href: string
}

export type Avisos = {
  avisos: Aviso[]
  /** Pendientes por área, para los números rojos del menú */
  conteos: Partial<Record<AreaAviso, number>>
}

const DIA = 24 * 60 * 60 * 1000
/** Un anuncio empieza a avisar esta cantidad de días antes de vencer */
export const DIAS_AVISO_ANUNCIO = 7
const MAXIMO = 20

export const TIPOS_MENSAJE: Record<string, string> = {
  contacto: 'Contacto',
  sumarse: 'Sumarse',
  tarifas: 'Tarifas de publicidad',
  musica: 'Música',
}

const nombreDe = (valor: unknown) =>
  valor && typeof valor === 'object' && 'nombre' in valor
    ? String((valor as { nombre: unknown }).nombre)
    : undefined

/** Días enteros que faltan hasta una fecha, contando por día calendario. */
export function diasHasta(fecha: string | Date, hoy: Date): number {
  const fin = new Date(fecha)
  const a = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())
  const b = Date.UTC(fin.getFullYear(), fin.getMonth(), fin.getDate())
  return Math.round((b - a) / DIA)
}

const venceEn = (dias: number) =>
  dias <= 0 ? 'vence hoy' : dias === 1 ? 'vence mañana' : `vence en ${dias} días`

/**
 * Lo que espera por el usuario en el panel: notas para revisar, anuncios por vencer y mensajes nuevos.
 * Cada consulta respeta los permisos del usuario, así que cada uno ve solo lo de sus áreas.
 */
export async function buscarAvisos(
  payload: Payload,
  user: TypedUser,
  admin: string,
  hoy = new Date(),
): Promise<Avisos> {
  const comun = { user, overrideAccess: false, depth: 1, limit: MAXIMO } as const
  const tope = new Date(hoy.getTime() + DIAS_AVISO_ANUNCIO * DIA)
  const inicioDeHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())

  const [notas, anuncios, mensajes, conversacion] = await Promise.all([
    payload
      .find({
        ...comun,
        collection: 'noticias',
        where: { estadoEditorial: { equals: 'en-revision' } },
        sort: '-updatedAt',
        draft: true,
        select: { titulo: true, autor: true, updatedAt: true },
      })
      .catch(() => null),
    payload
      .find({
        ...comun,
        collection: 'anuncios',
        where: {
          and: [
            { hasta: { greater_than_equal: inicioDeHoy.toISOString() } },
            { hasta: { less_than_equal: tope.toISOString() } },
          ],
        },
        sort: 'hasta',
        select: { nombre: true, hasta: true },
      })
      .catch(() => null),
    payload
      .find({
        ...comun,
        collection: 'mensajes',
        where: { estado: { equals: 'nuevo' } },
        sort: '-createdAt',
        select: { nombre: true, tipo: true, createdAt: true },
      })
      .catch(() => null),
    // Lo que te escribieron en la conversación de una nota en el último mes (cada uno ve solo las suyas)
    payload
      .find({
        ...comun,
        collection: SLUG_CONVERSACION,
        where: {
          and: [
            { autor: { not_equals: user.id } },
            { texto: { exists: true } },
            { createdAt: { greater_than: new Date(hoy.getTime() - 30 * DIA).toISOString() } },
          ],
        },
        sort: '-createdAt',
        limit: 100,
        depth: 0,
        select: { nota: true, autor: true, texto: true, leidoPor: true, createdAt: true },
      })
      .catch(() => null),
  ])

  const avisos: Aviso[] = []

  for (const nota of notas?.docs ?? []) {
    const autor = nombreDe(nota.autor)
    avisos.push({
      clave: `nota-${nota.id}`,
      area: 'noticias',
      antes: autor ? `${autor} mandó a revisión` : 'Para revisar:',
      destacado: `«${nota.titulo}»`,
      etiqueta: 'Noticias',
      fecha: String(nota.updatedAt),
      href: `${admin}/collections/noticias/${nota.id}`,
    })
  }

  for (const anuncio of anuncios?.docs ?? []) {
    const hasta = String(anuncio.hasta)
    avisos.push({
      clave: `anuncio-${anuncio.id}`,
      area: 'publi',
      antes: 'El anuncio de',
      destacado: anuncio.nombre,
      despues: `${venceEn(diasHasta(hasta, hoy))}.`,
      etiqueta: 'Publicidad',
      // Pasa a ser nuevo el día que entra en la ventana de aviso
      fecha: new Date(new Date(hasta).getTime() - DIAS_AVISO_ANUNCIO * DIA).toISOString(),
      href: `${admin}/collections/anuncios/${anuncio.id}`,
    })
  }

  for (const mensaje of mensajes?.docs ?? []) {
    avisos.push({
      clave: `mensaje-${mensaje.id}`,
      area: 'mensajes',
      antes: `Mensaje nuevo en ${TIPOS_MENSAJE[mensaje.tipo] ?? 'el sitio'} de`,
      destacado: mensaje.nombre,
      etiqueta: 'Mensajes',
      fecha: String(mensaje.createdAt),
      href: `${admin}/collections/mensajes/${mensaje.id}`,
    })
  }

  // Un aviso por nota, con el último mensaje sin leer
  const porNota = new Map<number, { fecha: string; autor: number | null; cantidad: number }>()
  for (const m of conversacion?.docs ?? []) {
    if (!esNuevoPara(m, user.id)) continue
    const nota = Number(typeof m.nota === 'object' ? m.nota?.id : m.nota)
    const previo = porNota.get(nota)
    if (previo) previo.cantidad += 1
    else
      porNota.set(nota, {
        fecha: String(m.createdAt),
        autor: m.autor == null ? null : Number(typeof m.autor === 'object' ? m.autor.id : m.autor),
        cantidad: 1,
      })
  }
  if (porNota.size) {
    const ids = [...porNota.keys()]
    const autores = [...new Set([...porNota.values()].map((v) => v.autor).filter((a) => a != null))]
    const [titulos, nombres] = await Promise.all([
      payload
        .find({
          collection: 'noticias',
          where: { id: { in: ids } },
          draft: true,
          depth: 0,
          pagination: false,
          select: { titulo: true },
          overrideAccess: true,
        })
        .catch(() => null),
      payload
        .find({
          collection: 'usuarios',
          where: { id: { in: autores } },
          depth: 0,
          pagination: false,
          select: { nombre: true },
          overrideAccess: true,
        })
        .catch(() => null),
    ])
    for (const [nota, { fecha, autor, cantidad }] of porNota) {
      const titulo = titulos?.docs.find((n) => n.id === nota)?.titulo
      const quien = nombres?.docs.find((u) => u.id === autor)?.nombre
      avisos.push({
        clave: `conversacion-${nota}-${fecha}`,
        area: 'noticias',
        antes: `${quien ?? 'Te escribieron'}${quien ? ' te escribió' : ''}${cantidad > 1 ? ` (${cantidad} mensajes)` : ''} sobre`,
        destacado: titulo ? `«${titulo}»` : 'una nota',
        etiqueta: 'Conversación',
        fecha,
        href: `${admin}/collections/noticias/${nota}?conversacion=1`,
      })
    }
  }

  avisos.sort((a, b) => b.fecha.localeCompare(a.fecha))

  return {
    avisos,
    conteos: {
      noticias: (notas?.totalDocs ?? 0) + porNota.size,
      publi: anuncios?.totalDocs ?? 0,
      mensajes: mensajes?.totalDocs ?? 0,
    },
  }
}

/** Avisos que el usuario todavía no vio: los posteriores a la última vez que marcó todo como leído. */
export function sinLeer(avisos: Aviso[], vistosHasta?: string | null): Set<string> {
  const desde = vistosHasta ? new Date(vistosHasta).getTime() : 0
  return new Set(avisos.filter((a) => new Date(a.fecha).getTime() > desde).map((a) => a.clave))
}

const MINUTO = 60 * 1000

/** "hace 5 min", "hace 3 h", "ayer", "hace 4 días". Se calcula al abrir una ventana, no en el servidor. */
export function haceCuanto(fecha: string, ahora = Date.now()): string {
  const min = Math.max(0, Math.round((ahora - new Date(fecha).getTime()) / MINUTO))
  if (min < 1) return 'recién'
  if (min < 60) return `hace ${min} min`
  const h = Math.round(min / 60)
  if (h < 24) return `hace ${h} h`
  const d = Math.round(h / 24)
  return d === 1 ? 'ayer' : `hace ${d} días`
}
