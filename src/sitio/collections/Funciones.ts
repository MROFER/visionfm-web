import type { CollectionConfig, PayloadRequest } from 'payload'

import { accesoPorArea, lecturaSinBorradorOArea } from '@/base/permisos'
import { endpointCopiarSemana } from '../cinevision/copiarSemana'
import { fechasAlBorrarFuncion, fechasAlCambiarFuncion } from '../cinevision/fechasDePelicula'
import { controlarSuperposicion } from '../cinevision/ocupacion'
import { endpointProgramar } from '../cinevision/programar'
import { campoId, FORMATOS, IDIOMAS } from './Peliculas'

type Datos = { pelicula?: unknown }

/** El idioma y el formato de la función tienen que ser de los que tiene la película. */
const deLaPelicula =
  (campo: 'idiomas' | 'formatos', nombre: string) =>
  async (valor: unknown, { siblingData, req }: { siblingData: Datos; req: PayloadRequest }) => {
    if (!valor) return 'Obligatorio.'
    const ref = siblingData.pelicula
    const id = ref && typeof ref === 'object' ? (ref as { id: number }).id : ref
    if (!id) return true
    const pelicula = await req.payload
      .findByID({ collection: 'peliculas', id: id as number, depth: 0, draft: true, req })
      .catch(() => null)
    if (!pelicula) return true
    return (pelicula[campo] as string[] | undefined)?.includes(String(valor))
      ? true
      : `La película no está cargada en ese ${nombre}.`
  }

// docs/04-esquema.md (funciones)
export const Funciones: CollectionConfig = {
  slug: 'funciones',
  labels: { singular: 'Función', plural: 'Funciones' },
  admin: {
    group: 'Cinevisión',
    listSearchableFields: ['id'],
    defaultColumns: ['codigo', 'pelicula', 'fechaHora', 'idioma', 'formato', 'borrador'],
    components: {
      beforeListTable: [
        '@/sitio/admin/GrillaFunciones#GrillaFunciones',
        '@/sitio/admin/destacada/Columnas#ColumnasFunciones',
      ],
      // Programar funciones (boceto del panel nuevo): varias funciones de una película de una vez
      views: {
        // Una función como en el boceto: sus datos, si está en la cartelera y qué más hay ese día
        edit: { root: { Component: '@/sitio/admin/funciones/Funcion#Funcion' } },
        programar: {
          Component: '@/sitio/admin/funciones/Programar#Programar',
          path: '/programar',
        },
      },
    },
  },
  endpoints: [endpointCopiarSemana, endpointProgramar],
  defaultSort: 'fechaHora',
  // Los borradores no salen en el sitio: solo los ve quien tiene acceso a Cinevisión
  access: { ...accesoPorArea('cinevision'), read: lecturaSinBorradorOArea('cinevision') },
  // Las fechas de la película (En cartelera desde, primera y última función) salen de sus funciones
  hooks: {
    beforeChange: [controlarSuperposicion],
    afterChange: [fechasAlCambiarFuncion],
    afterDelete: [fechasAlBorrarFuncion],
  },
  indexes: [{ fields: ['pelicula', 'fechaHora'] }],
  fields: [
    campoId('F'),
    {
      name: 'pelicula',
      label: 'Película',
      type: 'relationship',
      relationTo: 'peliculas',
      required: true,
    },
    {
      name: 'fechaHora',
      label: 'Fecha y hora',
      type: 'date',
      required: true,
      index: true,
      admin: {
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' },
        components: { Cell: '@/sitio/admin/destacada/Columnas#CeldaFechaFuncion' },
      },
    },
    {
      name: 'idioma',
      type: 'select',
      required: true,
      options: IDIOMAS,
      validate: deLaPelicula('idiomas', 'idioma'),
    },
    {
      name: 'formato',
      type: 'select',
      required: true,
      options: FORMATOS,
      validate: deLaPelicula('formatos', 'formato'),
    },
    {
      name: 'borrador',
      label: 'Borrador, sin publicar',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'No sale en la cartelera. Una función que se superpone con otra publicada queda en borrador hasta que se corrija.',
      },
    },
  ],
}
