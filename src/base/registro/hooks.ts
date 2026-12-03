import type {
  CollectionAfterChangeHook,
  CollectionConfig,
  CollectionAfterDeleteHook,
  CollectionAfterLoginHook,
  CollectionAfterLogoutHook,
  Config,
  GlobalAfterChangeHook,
  PayloadRequest,
} from 'payload'

import { diferencias, dispositivoDe, ipDe } from './diferencias'
import { SIN_REGISTRO } from '../usuarios/avisos'
import { SLUG_REGISTRO } from './RegistroActividad'

/** Campos del usuario cuyo cambio se registra como "cambió permisos". */
const CAMPOS_DE_PERMISOS = new Set([
  'rol',
  'ajusteNoticiasPublicar',
  'motivoAjuste',
  'seccionesPermitidas',
  'activo',
  'esOwner',
])

type Entrada = {
  accion: 'crear' | 'editar' | 'borrar' | 'cambiar-permisos' | 'ingresar' | 'salir'
  coleccion: string
  documentoId?: string | number
  titulo?: unknown
  cambios?: ReturnType<typeof diferencias>
  quien?: number | string | null
}

async function registrar(req: PayloadRequest, entrada: Entrada) {
  const { accion, coleccion, documentoId, titulo, cambios, quien } = entrada
  await req.payload.create({
    collection: SLUG_REGISTRO,
    data: {
      fecha: new Date().toISOString(),
      quien: (quien ?? req.user?.id ?? null) as number | null,
      accion,
      resumen: [coleccion, titulo ? `"${String(titulo).slice(0, 120)}"` : documentoId]
        .filter(Boolean)
        .join(' · '),
      coleccion,
      documentoId: documentoId != null ? String(documentoId) : undefined,
      campos: cambios?.campos,
      antes: cambios?.antes,
      despues: cambios?.despues,
      ip: ipDe(req.headers),
      dispositivo: dispositivoDe(req.headers?.get('user-agent')),
    },
    req,
    overrideAccess: true,
  })
}

/**
 * Cómo se registra una colección o ficha, en su `custom.registroActividad`:
 * - `false`: no se registra. Para lo que escribe el sistema por miles, como las butacas reservadas.
 * - `titulo`: el campo que nombra al documento en el resumen, en vez de título, nombre o email.
 * - `ocultos`: campos de los que se anota que cambiaron, pero no su valor (datos de compradores).
 */
export type OpcionesRegistro = false | { titulo?: string; ocultos?: string[] }

const opcionesDe = (config: { custom?: Record<string, unknown> }) =>
  config.custom?.registroActividad as OpcionesRegistro | undefined

const tituloDe = (doc: Record<string, unknown>, opciones?: OpcionesRegistro) =>
  opciones && opciones.titulo
    ? doc[opciones.titulo]
    : (doc.titulo ?? doc.nombre ?? doc.email ?? doc.alt ?? doc.filename)

const alCambiar: CollectionAfterChangeHook = async ({
  collection,
  doc,
  previousDoc,
  operation,
  req,
  context,
}) => {
  if (context?.[SIN_REGISTRO]) return doc
  const opciones = opcionesDe(collection)
  const cambios = diferencias(
    operation === 'create' ? null : previousDoc,
    doc,
    (opciones && opciones.ocultos) || [],
  )
  // Guardados sin cambios reales (por ejemplo, un ingreso que actualiza la sesión) no se registran
  if (operation === 'update' && cambios.campos.length === 0) return doc

  const esPermiso = collection.auth && cambios.campos.some((campo) => CAMPOS_DE_PERMISOS.has(campo))
  await registrar(req, {
    accion: operation === 'create' ? 'crear' : esPermiso ? 'cambiar-permisos' : 'editar',
    coleccion: collection.slug,
    documentoId: doc.id,
    titulo: tituloDe(doc, opciones),
    cambios,
  })
  return doc
}

const alBorrar: CollectionAfterDeleteHook = async ({ collection, doc, req }) => {
  const opciones = opcionesDe(collection)
  await registrar(req, {
    accion: 'borrar',
    coleccion: collection.slug,
    documentoId: doc.id,
    titulo: tituloDe(doc, opciones),
    cambios: diferencias(doc, null, (opciones && opciones.ocultos) || []),
  })
}

const alIngresar: CollectionAfterLoginHook = async ({ collection, user, req }) => {
  await registrar(req, {
    accion: 'ingresar',
    coleccion: collection.slug,
    documentoId: user.id,
    quien: user.id,
  })
  return user
}

const alSalir: CollectionAfterLogoutHook = async ({ collection, req }) => {
  if (req.user)
    await registrar(req, { accion: 'salir', coleccion: collection.slug, documentoId: req.user.id })
}

const alCambiarFicha: GlobalAfterChangeHook = async ({ global, doc, previousDoc, req }) => {
  const opciones = opcionesDe(global)
  const cambios = diferencias(previousDoc, doc, (opciones && opciones.ocultos) || [])
  if (cambios.campos.length > 0) {
    await registrar(req, {
      accion: 'editar',
      coleccion: global.slug,
      titulo: global.label ?? global.slug,
      cambios,
    })
  }
  return doc
}

/**
 * Suma el registro de actividad a todas las colecciones y fichas de la configuración,
 * así ninguna nueva queda sin registrar por olvido. Solo se saltea lo que lo pide en
 * `custom.registroActividad` (ver `OpcionesRegistro`).
 */
export function conRegistroDeActividad(config: Config): Config {
  return {
    ...config,
    collections: (config.collections ?? []).map((coleccion: CollectionConfig) => {
      if (coleccion.slug === SLUG_REGISTRO || opcionesDe(coleccion) === false) return coleccion
      const hooks = coleccion.hooks ?? {}
      return {
        ...coleccion,
        hooks: {
          ...hooks,
          afterChange: [...(hooks.afterChange ?? []), alCambiar],
          afterDelete: [...(hooks.afterDelete ?? []), alBorrar],
          ...(coleccion.auth
            ? {
                afterLogin: [...(hooks.afterLogin ?? []), alIngresar],
                afterLogout: [...(hooks.afterLogout ?? []), alSalir],
              }
            : {}),
        },
      }
    }),
    globals: (config.globals ?? []).map((ficha) =>
      opcionesDe(ficha) === false
        ? ficha
        : {
            ...ficha,
            hooks: {
              ...ficha.hooks,
              afterChange: [...(ficha.hooks?.afterChange ?? []), alCambiarFicha],
            },
          },
    ),
  }
}
