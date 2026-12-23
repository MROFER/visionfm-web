import { redirect } from 'next/navigation'
import type { DocumentViewServerProps } from 'payload'

import { tienePermiso, type UsuarioConPermisos } from '@/base/permisos/permisos'

import { funcionesEntre } from '../../cinevision/ocupacion'
import { DESFASAJE } from '../../cinevision/semana'
import { diaEnMontevideo, sumarDias } from '../../publicidad/fechas'
import { entradasDeLaFuncion } from './entradas'
import { FuncionCliente } from './FuncionCliente'

/**
 * Una función (boceto del panel nuevo): sus datos para cambiar, si está en la cartelera o en borrador y
 * qué más hay ese día en Cinevisión. Crear una función nueva se hace desde Programar funciones.
 */
export async function Funcion({ doc, initPageResult }: DocumentViewServerProps) {
  const { req, permissions } = initPageResult
  const { payload, user } = req
  const admin = payload.config.routes.admin
  const lista = `${admin}/collections/funciones`
  if (!user || user.collection !== 'usuarios') return null
  if (!doc?.id) redirect(`${lista}/programar`)

  const { docs } = await payload.find({
    collection: 'peliculas',
    select: { titulo: true, duracion: true, idiomas: true, formatos: true },
    sort: 'titulo',
    depth: 0,
    draft: true,
    limit: 300,
    pagination: false,
    user,
    overrideAccess: false,
  })
  const peliculas = docs.map((p) => ({
    id: p.id,
    titulo: p.titulo,
    duracion: p.duracion,
    idiomas: (p.idiomas ?? []) as string[],
    formatos: (p.formatos ?? []) as string[],
  }))

  // Lo de ese día y los de al lado: alcanza para ver con qué se superpone si se cambia la fecha un poco
  const dia = diaEnMontevideo(doc.fechaHora as string)
  const desde = Date.parse(`${sumarDias(dia, -8)}T00:00:00${DESFASAJE}`)
  const hasta = Date.parse(`${sumarDias(dia, 9)}T00:00:00${DESFASAJE}`)
  const cerca = await funcionesEntre(req, desde, hasta)
  const pelicula = doc.pelicula as number | { id: number }

  // Las entradas que ofrece, para quien ve los tipos de entrada (módulo de entradas)
  const entradas = permissions?.collections?.tiposEntrada?.read
    ? entradasDeLaFuncion(
        (
          await payload.find({
            collection: 'tiposEntrada',
            where: { enVenta: { equals: true } },
            sort: '_order',
            depth: 0,
            limit: 100,
            pagination: false,
            user,
            overrideAccess: false,
          })
        ).docs as unknown as Record<string, unknown>[],
        {
          formato: doc.formato as string,
          fechaHora: doc.fechaHora as string,
          tipos: doc.tipos,
        },
      )
    : null
  const vende = tienePermiso(user as unknown as UsuarioConPermisos, 'entradas', 'crear')

  const puede = permissions?.collections?.funciones
  return (
    <FuncionCliente
      funcion={{
        id: Number(doc.id),
        pelicula: typeof pelicula === 'object' ? pelicula.id : pelicula,
        fechaHora: doc.fechaHora as string,
        idioma: doc.idioma as string,
        formato: doc.formato as string,
        borrador: Boolean(doc.borrador),
      }}
      peliculas={peliculas}
      cerca={cerca.map((f) => ({ ...f, id: Number(f.id) }))}
      api={`${payload.config.serverURL ?? ''}${payload.config.routes.api}/funciones`}
      admin={admin}
      puedeEditar={Boolean(puede?.update)}
      puedeBorrar={Boolean(puede?.delete)}
      entradas={entradas}
      boleteria={vende && !doc.borrador ? `${admin}/boleteria?funcion=${doc.id}` : undefined}
    />
  )
}
