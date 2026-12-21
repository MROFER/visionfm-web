import type {
  CollectionAfterChangeHook,
  CollectionBeforeDeleteHook,
  Endpoint,
  PayloadRequest,
} from 'payload'

import { NOMBRES_ROL, tienePermiso, type Rol, type UsuarioConPermisos } from '@/base/permisos'
import { SLUG_CONVERSACION } from '../collections/ConversacionNotas'
import { recibeAlInstante, type DestinatarioPosible, type Estado } from '../lib/flujo-editorial'
import { esNuevoPara, tipoPorCambio, type TipoMensaje } from './conversacion'

const idDe = (valor: unknown) =>
  valor && typeof valor === 'object' ? (valor as { id: number }).id : (valor as number)

const usuarioDe = (req: PayloadRequest) => req.user as unknown as UsuarioConPermisos | null

/** Anota en la conversación cuando se crea la nota y cada vez que cambia de estado. */
export const anotarEnConversacion: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  operation,
  req,
}) => {
  const tipo: TipoMensaje | null =
    operation === 'create'
      ? 'creo'
      : tipoPorCambio(previousDoc?.estadoEditorial as Estado, doc.estadoEditorial as Estado)
  // Las notas importadas no tienen usuario: no se anotan al crearse
  if (!tipo || (tipo === 'creo' && !req.user)) return doc
  await req.payload.create({
    collection: SLUG_CONVERSACION,
    data: {
      nota: doc.id,
      autor: req.user?.id ?? null,
      tipo,
      // Al devolver, el motivo queda como el mensaje de ese paso
      texto: tipo === 'devolvio' ? (doc.comentarioEditor ?? null) : null,
      leidoPor: req.user ? [req.user.id] : [],
    },
    overrideAccess: true,
    req,
  })
  return doc
}

/** Antes de borrar una nota se borra su conversación (cada mensaje apunta a la nota). */
export const borrarConversacion: CollectionBeforeDeleteHook = async ({ id, req }) => {
  await req.payload.delete({
    collection: SLUG_CONVERSACION,
    where: { nota: { equals: id } },
    overrideAccess: true,
    req,
  })
}

type NotaDeLaConversacion = { id: number; titulo?: string; autor?: unknown }

/** La nota, si quien pide puede ver su conversación: quien edita todas, o quien la escribió. */
async function notaVisible(req: PayloadRequest): Promise<NotaDeLaConversacion | Response> {
  const usuario = usuarioDe(req)
  if (!usuario) return Response.json({ error: 'Sin sesión.' }, { status: 401 })
  const id = Number(req.routeParams?.id)
  const nota = Number.isFinite(id)
    ? ((await req.payload
        .findByID({
          collection: 'noticias',
          id,
          draft: true,
          depth: 0,
          select: { titulo: true, autor: true },
          overrideAccess: true,
          req,
        })
        .catch(() => null)) as NotaDeLaConversacion | null)
    : null
  if (!nota) return Response.json({ error: 'No existe la nota.' }, { status: 404 })
  const esSuya = nota.autor != null && String(idDe(nota.autor)) === String(usuario.id)
  if (!esSuya && !tienePermiso(usuario, 'noticias', 'editarTodo'))
    return Response.json({ error: 'Sin permiso.' }, { status: 403 })
  return nota
}

type Persona = { id: number; nombre: string; rol: string | null }

async function personas(req: PayloadRequest, ids: number[]): Promise<Map<number, Persona>> {
  const unicos = [...new Set(ids.filter(Boolean))]
  if (!unicos.length) return new Map()
  const { docs } = await req.payload.find({
    collection: 'usuarios',
    where: { id: { in: unicos } },
    select: { nombre: true, rol: true },
    depth: 0,
    pagination: false,
    overrideAccess: true,
    req,
  })
  return new Map(
    docs.map((u) => [
      u.id as number,
      {
        id: u.id as number,
        nombre: String(u.nombre ?? ''),
        rol: u.rol ? (NOMBRES_ROL[u.rol as Rol] ?? null) : null,
      },
    ]),
  )
}

const mensajesDe = (req: PayloadRequest, nota: number) =>
  req.payload.find({
    collection: SLUG_CONVERSACION,
    where: { nota: { equals: nota } },
    sort: 'createdAt',
    depth: 0,
    limit: 500,
    overrideAccess: true,
    req,
  })

const sinCache = { headers: { 'Cache-Control': 'no-store' } }

/** GET /cms-api/noticias/{id}/conversacion: quién la escribió y la conversación, con los nuevos marcados. */
const leer: Endpoint = {
  path: '/:id/conversacion',
  method: 'get',
  handler: async (req) => {
    const nota = await notaVisible(req)
    if (nota instanceof Response) return nota
    const yo = req.user!.id
    const { docs } = await mensajesDe(req, nota.id)
    const quien = await personas(req, [
      idDe(nota.autor),
      ...docs.map((m) => idDe(m.autor)).filter(Boolean),
    ])
    const mensajes = docs.map((m) => {
      const autor = m.autor != null ? (quien.get(idDe(m.autor)) ?? null) : null
      return {
        id: m.id,
        tipo: m.tipo,
        texto: m.texto ?? null,
        fecha: m.createdAt,
        autor,
        propio: autor != null && String(autor.id) === String(yo),
        nuevo: esNuevoPara(m, yo),
      }
    })
    return Response.json(
      {
        autor: nota.autor != null ? (quien.get(idDe(nota.autor)) ?? null) : null,
        mensajes,
        nuevos: mensajes.filter((m) => m.nuevo).length,
      },
      sinCache,
    )
  },
}

/** Los editores que reciben avisos de notas para revisar, menos quien escribe. */
export async function editoresQueAvisan(req: PayloadRequest): Promise<DestinatarioPosible[]> {
  const { docs } = await req.payload.find({
    collection: 'usuarios',
    where: { recibeAvisosRevision: { equals: true } },
    pagination: false,
    depth: 0,
    overrideAccess: true,
    req,
  })
  return (docs as DestinatarioPosible[]).filter(
    (u) =>
      tienePermiso(u as unknown as UsuarioConPermisos, 'noticias', 'aprobar') &&
      String(u.id) !== String(req.user?.id),
  )
}

/** POST /cms-api/noticias/{id}/conversacion `{ texto }`: suma un mensaje y le avisa al otro por email. */
const escribir: Endpoint = {
  path: '/:id/conversacion',
  method: 'post',
  handler: async (req) => {
    const nota = await notaVisible(req)
    if (nota instanceof Response) return nota
    const cuerpo = (await req.json?.().catch(() => null)) as { texto?: unknown } | null
    const texto = typeof cuerpo?.texto === 'string' ? cuerpo.texto.trim() : ''
    if (!texto) return Response.json({ error: 'Escribí un mensaje.' }, { status: 400 })
    if (texto.length > 2000)
      return Response.json({ error: 'El mensaje es muy largo.' }, { status: 400 })

    const yo = req.user!.id
    await req.payload.create({
      collection: SLUG_CONVERSACION,
      data: { nota: nota.id, autor: yo, tipo: 'mensaje', texto, leidoPor: [yo] },
      overrideAccess: true,
      req,
    })

    // Si escribe quien hizo la nota, les llega a los editores; si escribe un editor, a quien la hizo
    const esSuya = nota.autor != null && String(idDe(nota.autor)) === String(yo)
    let destinatarios: DestinatarioPosible[] = []
    if (esSuya) destinatarios = await editoresQueAvisan(req)
    else if (nota.autor != null) {
      const autor = await req.payload
        .findByID({ collection: 'usuarios', id: idDe(nota.autor), depth: 0, req })
        .catch(() => null)
      if (autor) destinatarios = [autor as DestinatarioPosible]
    }
    const link = `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/admin/collections/noticias/${nota.id}?conversacion=1`
    const asunto = `${req.user?.nombre ?? 'Alguien'} te escribió sobre «${nota.titulo ?? 'una nota'}»`
    await Promise.all(
      destinatarios.filter(recibeAlInstante).map((u) =>
        req.payload
          .sendEmail({
            to: u.email,
            subject: asunto,
            text: `${texto}\n\nVer la conversación: ${link}`,
          })
          .catch((err: unknown) =>
            req.payload.logger.error({ err, msg: `No se pudo avisar a ${u.email}` }),
          ),
      ),
    )
    return Response.json({ ok: true }, sinCache)
  },
}

/** POST /cms-api/noticias/{id}/conversacion/leida: marca como vistos los mensajes nuevos. */
const marcarLeida: Endpoint = {
  path: '/:id/conversacion/leida',
  method: 'post',
  handler: async (req) => {
    const nota = await notaVisible(req)
    if (nota instanceof Response) return nota
    const yo = req.user!.id
    const { docs } = await mensajesDe(req, nota.id)
    await Promise.all(
      docs
        .filter((m) => esNuevoPara(m, yo))
        .map((m) =>
          req.payload.update({
            collection: SLUG_CONVERSACION,
            id: m.id,
            data: { leidoPor: [...(m.leidoPor ?? []).map(idDe), yo] },
            overrideAccess: true,
            req,
          }),
        ),
    )
    return Response.json({ ok: true }, sinCache)
  },
}

export const endpointsConversacion: Endpoint[] = [leer, escribir, marcarLeida]
