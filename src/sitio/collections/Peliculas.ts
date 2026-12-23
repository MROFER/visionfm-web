import type { CollectionAfterChangeHook, CollectionConfig, Field } from 'payload'

import { campoSeo } from '@/base/fields/seo'
import { campoSlug } from '@/base/fields/slug'
import {
  accesoPorArea,
  lecturaPublicadoOArea,
  soloPublicaQuienPuede,
  anotarSiEsBorrador,
} from '@/base/permisos'
import { idDeYouTube } from '../lib/youtube'
import { endpointDestacadas } from '../cinevision/destacadas'
import { diaEnMontevideo } from '../publicidad/fechas'

export const IDIOMAS = [
  { label: 'Subtitulada', value: 'subtitulada' },
  { label: 'Doblada', value: 'doblada' },
]
export const FORMATOS = [
  { label: '2D', value: '2d' },
  { label: '3D', value: '3d' },
]

/** El ID a la vista, con su letra (P-12): la boletería lo usa (22/12/2026). Se calcula, no se guarda. */
export const campoId = (letra: 'P' | 'F'): Field => ({
  name: 'codigo',
  label: 'ID',
  type: 'text',
  virtual: true,
  admin: {
    readOnly: true,
    disableListFilter: true,
    components: { Field: '@/base/admin/acciones/Acciones#Nada' },
  },
  hooks: { afterRead: [({ data }) => (data?.id != null ? `${letra}-${data.id}` : null)] },
})

/**
 * El texto alternativo del afiche sigue al título (22/12/2026): si la película cambia de nombre, o el afiche
 * se subió antes de escribirlo, queda "Afiche de [título]". No toca uno escrito a mano.
 */
const altDelAfiche: CollectionAfterChangeHook = async ({ doc, req }) => {
  const id = doc.afiche && typeof doc.afiche === 'object' ? doc.afiche.id : doc.afiche
  if (!id || !doc.titulo) return doc
  const alt = `Afiche de ${String(doc.titulo).trim()}`.slice(0, 160)
  const medio = await req.payload
    .findByID({ collection: 'medios', id, depth: 0, req, overrideAccess: true })
    .catch(() => null)
  if (medio && medio.alt !== alt && (!medio.alt || medio.alt.startsWith('Afiche de ')))
    await req.payload.update({ collection: 'medios', id, data: { alt }, req, overrideAccess: true })
  return doc
}

/**
 * Campos que no sirven como columna de la lista (22/12/2026): la ficha técnica, lo de Google, la dirección,
 * la sinopsis, el afiche y el tráiler. En Columnas quedan solo los datos que sirven para ordenar y mirar.
 */
/** Ni columna ni filtro en la lista: no sirve para encontrar una película. */
const sinColumna = (campo: Field): Field => {
  const c = { ...campo } as Field & { admin?: Record<string, unknown>; fields?: Field[] }
  if ('name' in c) c.admin = { ...c.admin, disableListColumn: true, disableListFilter: true }
  if (c.fields) c.fields = c.fields.map(sinColumna)
  return c
}

const NADA = '@/base/admin/acciones/Acciones#Nada'
const CINE = '@/sitio/admin/cine/Pelicula'

// docs/04-esquema.md (peliculas). Armada como la nota (boceto del 22/12/2026): a la izquierda la película
// y los créditos; a la derecha Publicar, Estreno, sus funciones y, cerrado, lo de Google y redes.
export const Peliculas: CollectionConfig = {
  slug: 'peliculas',
  labels: { singular: 'Película', plural: 'Películas' },
  admin: {
    group: 'Cinevisión',
    useAsTitle: 'titulo',
    listSearchableFields: ['titulo', 'id'],
    defaultColumns: ['inicio', 'codigo', 'titulo', 'createdAt', 'funcionesProximas', 'estado'],
    components: {
      // Las destacadas del Inicio (que también fijan las columnas) y después los filtros rápidos
      beforeListTable: [
        '@/sitio/admin/cine/Destacadas#Destacadas',
        '@/sitio/admin/cine/FiltrosPeliculas#FiltrosPeliculas',
      ],
      views: { edit: { default: { tab: { label: 'Película' } } } },
      edit: {
        SaveDraftButton: NADA,
        PublishButton: NADA,
        Status: `${CINE}#EstadoDeLaPelicula`,
      },
    },
  },
  endpoints: [endpointDestacadas],
  versions: { drafts: true, maxPerDoc: 20 },
  access: {
    ...accesoPorArea('cinevision'),
    read: lecturaPublicadoOArea('cinevision'),
  },
  hooks: {
    beforeOperation: [anotarSiEsBorrador],
    beforeChange: [soloPublicaQuienPuede('cinevision')],
    afterChange: [altDelAfiche],
  },
  fields: [
    {
      // En la lista: la estrella de las destacadas del Inicio (23/12/2026). Se guardan en
      // src/sitio/globals/PortadaCinevision.ts; la columna solo muestra y cambia
      name: 'inicio',
      label: 'Inicio',
      type: 'checkbox',
      virtual: true,
      admin: {
        disableBulkEdit: true,
        disableListFilter: true,
        components: { Field: NADA, Cell: '@/sitio/admin/cine/DestacadasCliente#EstrellaCine' },
      },
    },
    campoId('P'),
    {
      // La de Payload, con la fecha corta en la lista como Noticias y Entrevistas (23/12/2026): 21/12/2026 16:55
      name: 'createdAt',
      label: 'Fecha de creación',
      type: 'date',
      index: true,
      admin: {
        disableBulkEdit: true,
        hidden: true,
        date: { displayFormat: 'dd/MM/yyyy HH:mm' },
      },
    },
    {
      type: 'collapsible',
      label: 'La película',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'titulo',
              label: 'Título',
              type: 'text',
              required: true,
              // En la lista, el título también lleva a la ficha, como el ID (22/12/2026)
              admin: { components: { Cell: '@/sitio/admin/destacada/Estrella#CeldaTitulo' } },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'genero',
              label: 'Género',
              type: 'text',
              required: true,
              admin: { width: '50%' },
            },
            {
              name: 'duracion',
              label: 'Duración (min)',
              type: 'number',
              required: true,
              min: 1,
              admin: { width: '25%' },
            },
            {
              name: 'calificacion',
              label: 'Calificación',
              type: 'select',
              required: true,
              admin: { width: '25%' },
              options: [
                { label: 'ATP', value: 'atp' },
                { label: '+7', value: '7' },
                { label: '+13', value: '13' },
                { label: '+16', value: '16' },
                { label: '+18', value: '18' },
              ],
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'idiomas',
              type: 'select',
              hasMany: true,
              required: true,
              options: IDIOMAS,
              admin: { width: '50%', components: { Field: `${CINE}#Botones` } },
            },
            {
              name: 'formatos',
              type: 'select',
              hasMany: true,
              required: true,
              options: FORMATOS,
              admin: { width: '50%', components: { Field: `${CINE}#Botones` } },
            },
          ],
        },
        sinColumna({ name: 'sinopsis', type: 'textarea', required: true }),
        {
          type: 'row',
          fields: [
            sinColumna({
              name: 'afiche',
              type: 'upload',
              relationTo: 'medios',
              required: true,
              admin: {
                description: 'Vertical, proporción 2:3.',
                width: '50%',
                components: { Field: '@/sitio/admin/cine/Afiche#CampoAfiche' },
              },
            }),
            sinColumna({
              name: 'trailer',
              label: 'Tráiler',
              type: 'text',
              admin: { description: 'Pegá el link de YouTube.', width: '50%' },
              hooks: {
                beforeValidate: [({ value }) => (value ? (idDeYouTube(value) ?? value) : value)],
              },
              validate: (valor: unknown) =>
                !valor || idDeYouTube(String(valor)) ? true : 'No es un link de YouTube.',
            }),
          ],
        },
      ],
    },
    {
      // La ficha técnica, abierta (22/12/2026): antes se llamaba Créditos y quedaba cerrada
      type: 'collapsible',
      label: 'Ficha técnica',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'tituloOriginal', label: 'Título original', type: 'text' },
            {
              name: 'anio',
              label: 'Año',
              type: 'number',
              min: 1890,
              max: 2100,
              admin: { width: '25%' },
            },
          ],
        },
        sinColumna({
          name: 'creditos',
          label: false,
          type: 'group',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'direccion', label: 'Dirección', type: 'text' },
                { name: 'guion', label: 'Guion', type: 'text' },
              ],
            },
            { name: 'reparto', type: 'text' },
            {
              type: 'row',
              fields: [
                { name: 'pais', label: 'País', type: 'text' },
                { name: 'idiomaOriginal', label: 'Idioma original', type: 'text' },
                { name: 'distribuidora', type: 'text' },
              ],
            },
          ],
        }),
      ],
    },
    {
      type: 'collapsible',
      label: 'Publicar',
      admin: { position: 'sidebar' },
      fields: [
        {
          name: 'publicar',
          type: 'ui',
          admin: {
            disableListColumn: true,
            components: { Field: '@/sitio/admin/entrevistas/PublicarEntrevista#PublicarPelicula' },
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'En el cine',
      admin: { position: 'sidebar' },
      fields: [
        {
          name: 'fechaEstreno',
          label: 'En cartelera desde',
          type: 'date',
          // Hoy por defecto, para cargar rápido; se cambia si ya estaba en el cine (22/12/2026)
          defaultValue: () => `${diaEnMontevideo(new Date())}T12:00:00.000Z`,
          // Obligatoria (22/12/2026): de ella salen Próximamente, la etiqueta y En cartelera
          validate: (valor: unknown) => (valor ? true : 'Poné desde qué día está en cartelera.'),
          admin: {
            // En la lista va la fecha de creación (22/12/2026)
            disableListColumn: true,
            date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' },
            description:
              'Viene con la fecha de hoy. Si la película ya estaba en el cine, poné el día real.',
          },
        },
        {
          // La última función publicada, para los filtros de la lista (src/sitio/cinevision/ultimaFuncion.ts)
          name: 'ultimaFuncion',
          label: 'Última función',
          type: 'date',
          admin: {
            readOnly: true,
            disableListColumn: true,
            disableListFilter: true,
            components: { Field: NADA },
          },
        },
        {
          name: 'etiquetaEstreno',
          label: 'Etiqueta',
          type: 'select',
          // Sin etiqueta por defecto (22/12/2026): una película vieja cargada sin tocar nada no queda como
          // estreno por error
          defaultValue: 'sin',
          options: [
            { label: 'Sin etiqueta', value: 'sin' },
            { label: 'Estreno', value: 'estreno' },
            { label: 'Reestreno', value: 'reestreno' },
          ],
          admin: {
            // La ayuda cambia según el botón elegido (22/12/2026)
            custom: {
              ayuda: {
                sin: 'No lleva etiqueta: desde la fecha sale como «En cartelera».',
                estreno:
                  'Dice «Estreno» los primeros 7 días desde la fecha. Para una película nueva.',
                reestreno:
                  'Dice «Reestreno» los primeros 7 días. Para una película que ya terminó su paso por los cines y vuelve tiempo después, como un clásico.',
              },
            },
            components: { Field: `${CINE}#Botones` },
          },
        },
        {
          name: 'verEstreno',
          type: 'ui',
          admin: { disableListColumn: true, components: { Field: `${CINE}#EstadoDelEstreno` } },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Funciones',
      admin: { position: 'sidebar' },
      fields: [
        {
          name: 'verFunciones',
          type: 'ui',
          admin: {
            disableListColumn: true,
            components: { Field: `${CINE}#FuncionesDeLaPelicula` },
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Más opciones',
      admin: { position: 'sidebar', initCollapsed: true },
      fields: [
        // La dirección sale del título y no se muestra (src/base/fields/slug.ts)
        sinColumna(campoSlug('titulo', { unique: true })),
        {
          name: 'vistaEnGoogle',
          type: 'ui',
          admin: {
            disableListColumn: true,
            components: { Field: `${CINE}#VistaEnGooglePelicula` },
          },
        },
        {
          type: 'collapsible',
          label: 'Personalizar para Google y redes',
          admin: { initCollapsed: true },
          fields: [
            sinColumna({
              ...campoSeo,
              label: false,
              admin: {},
              fields: [
                { name: 'titulo', label: 'Título', type: 'text', maxLength: 70 },
                { name: 'descripcion', label: 'Descripción', type: 'textarea', maxLength: 160 },
                {
                  name: 'imagen',
                  label: 'Imagen para compartir',
                  type: 'upload',
                  relationTo: 'medios',
                  admin: { description: 'Si no ponés una, usa el afiche.' },
                },
              ],
            }),
          ],
        },
      ],
    },
    {
      // En la lista: cuántas funciones publicadas le quedan por delante (22/12/2026). Se calcula, no se guarda
      name: 'funcionesProximas',
      label: 'Funciones',
      type: 'number',
      virtual: true,
      admin: {
        readOnly: true,
        disableListFilter: true,
        components: { Field: NADA, Cell: '@/sitio/admin/destacada/Columnas#FuncionesCelda' },
      },
      hooks: {
        afterRead: [
          async ({ data, req }) => {
            if (data?.id == null) return 0
            const { totalDocs } = await req.payload.count({
              collection: 'funciones',
              where: {
                pelicula: { equals: data.id },
                fechaHora: { greater_than_equal: new Date().toISOString() },
                borrador: { not_equals: true },
              },
              overrideAccess: true,
              req,
            })
            return totalDocs
          },
        ],
      },
    },
    {
      // El estado en la lista, como etiqueta de color
      name: 'estado',
      type: 'text',
      virtual: true,
      admin: {
        readOnly: true,
        disableListFilter: true,
        components: { Field: NADA, Cell: '@/sitio/admin/destacada/Columnas#EstadoCelda' },
      },
      hooks: { afterRead: [({ data }) => data?._status ?? null] },
    },
  ],
}
