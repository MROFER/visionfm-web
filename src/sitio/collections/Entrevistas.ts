import type { CollectionBeforeChangeHook, CollectionConfig, FieldHook } from 'payload'

import { campoSlug } from '@/base/fields/slug'
import { campoBusqueda } from '@/sitio/busqueda/campo'
import { transcribirAlSubirAudio } from '@/sitio/transcripcion/tarea'
import {
  accesoPorArea,
  autorPorDefecto,
  lecturaPublicadoOArea,
  soloPublicaQuienPuede,
  anotarSiEsBorrador,
} from '@/base/permisos'
import { endpointsDestacada } from '@/sitio/entrevistas/destacada'

/**
 * La primera vez que se publica, anota el momento: de ahí sale la hora del archivo de Entrevistas.
 * El panel no la pide; la fecha sí, para poder cargar entrevistas de otros días.
 */
const anotarPrimeraPublicacion: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  if (data?._status === 'published' && !data.publicadaEn && !originalDoc?.publicadaEn)
    return { ...data, publicadaEn: new Date().toISOString() }
  return data
}

/** La entrevista es siempre de quien la subió: nadie cambia el autor (21/12/2026). */
const autorFijo: CollectionBeforeChangeHook = ({ data, originalDoc, req, operation }) => {
  if (operation === 'update' && req.user && originalDoc)
    data.autor =
      (originalDoc.autor && typeof originalDoc.autor === 'object'
        ? originalDoc.autor.id
        : originalDoc.autor) ?? null
  return data
}

/** El nombre de quien subió la entrevista; una consulta por persona en cada pedido. */
const nombreDelAutor: FieldHook = async ({ siblingData, req }) => {
  const autor = siblingData?.autor
  const id = autor && typeof autor === 'object' ? (autor as { id: number }).id : autor
  if (id == null) return null
  if (autor && typeof autor === 'object' && 'nombre' in autor) return String(autor.nombre ?? '')
  req.context.nombresDeAutores ??= new Map<unknown, Promise<string | null>>()
  const memo = req.context.nombresDeAutores as Map<unknown, Promise<string | null>>
  if (!memo.has(id))
    memo.set(
      id,
      req.payload
        .findByID({
          collection: 'usuarios',
          id,
          depth: 0,
          overrideAccess: true,
          select: { nombre: true },
        })
        .then((u) => (u?.nombre as string | undefined) ?? null)
        .catch(() => null),
    )
  return memo.get(id)
}

/**
 * El título de la entrevista se arma solo con a quién entrevistaron y de qué hablaron (21/12/2026): es el que
 * se ve arriba de la ficha y en la lista. Nadie lo escribe.
 */
const armarTitulo: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const entrevistado = String(data.entrevistado ?? originalDoc?.entrevistado ?? '').trim()
  const tema = String(data.tema ?? originalDoc?.tema ?? '').trim()
  data.titulo = [entrevistado, tema].filter(Boolean).join(': ')
  return data
}

// docs/04-esquema.md (entrevistas). Armada como la nota (21/12/2026): a la izquierda la entrevista; a la
// derecha Publicar, Dónde sale y, cerrado, lo que se completa solo. Las secciones son solo visuales.
export const Entrevistas: CollectionConfig = {
  slug: 'entrevistas',
  labels: { singular: 'Entrevista', plural: 'Entrevistas' },
  admin: {
    group: 'Radio',
    useAsTitle: 'titulo',
    // Las cinco primeras quedan fijas en la lista (estilo.scss); las demás se suman desde Columnas
    defaultColumns: ['destacada', 'titulo', 'programa', 'fecha', 'estado'],
    components: {
      beforeListTable: ['@/sitio/admin/destacada/ModoDestacada#ModoDestacada'],
      views: { edit: { default: { tab: { label: 'Entrevista' } } } },
      edit: {
        SaveDraftButton: '@/base/admin/acciones/Acciones#Nada',
        PublishButton: '@/base/admin/acciones/Acciones#Nada',
        Status: '@/sitio/admin/nota/EstadoDeLaNota#EstadoDeLaNota',
      },
    },
  },
  defaultSort: '-fecha',
  versions: { drafts: true, maxPerDoc: 30 },
  endpoints: endpointsDestacada,
  access: {
    ...accesoPorArea('radio', { campoAutor: 'autor' }),
    read: lecturaPublicadoOArea('radio'),
  },
  hooks: {
    beforeOperation: [anotarSiEsBorrador],
    beforeChange: [
      autorPorDefecto(),
      autorFijo,
      soloPublicaQuienPuede('radio'),
      anotarPrimeraPublicacion,
      armarTitulo,
    ],
    afterChange: [transcribirAlSubirAudio],
  },
  fields: [
    {
      type: 'collapsible',
      label: 'La entrevista',
      fields: [
        {
          name: 'entrevistado',
          label: '¿A quién entrevistaron?',
          type: 'text',
          required: true,
          admin: { placeholder: 'Directora del Centro Cultural' },
        },
        {
          name: 'tema',
          label: '¿De qué hablaron?',
          type: 'text',
          required: true,
          admin: {
            placeholder: 'Los talleres de verano',
            description: 'El título se arma solo con estas dos respuestas.',
          },
        },
        {
          name: 'fecha',
          label: 'Salió al aire el',
          type: 'date',
          required: true,
          index: true,
          admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' } },
        },
        {
          name: 'audio',
          type: 'upload',
          relationTo: 'archivos',
          required: true,
          filterOptions: { mimeType: { in: ['audio/mpeg', 'audio/mp4', 'audio/x-m4a'] } },
          admin: { description: 'MP3 o M4A, hasta 90 MB.' },
        },
        {
          name: 'verDuracion',
          type: 'ui',
          admin: {
            disableListColumn: true,
            components: { Field: '@/sitio/admin/entrevistas/Duracion#Duracion' },
          },
        },
        { name: 'foto', type: 'upload', relationTo: 'medios' },
        { name: 'resumen', type: 'textarea', admin: { description: 'Para Google y el buscador.' } },
        {
          // Si quedan vacíos, los botones de la página llevan al canal de la radio (Ajustes → Redes)
          type: 'row',
          fields: [
            {
              name: 'spotify',
              label: 'Enlace en Spotify',
              type: 'text',
              validate: enlaceOpcional,
              admin: {
                description:
                  'El episodio de esta entrevista. Si queda vacío, el botón lleva al canal.',
              },
            },
            {
              name: 'youtube',
              label: 'Enlace en YouTube',
              type: 'text',
              validate: enlaceOpcional,
              admin: {
                description:
                  'El video de esta entrevista. Si queda vacío, el botón lleva al canal.',
              },
            },
          ],
        },
        {
          // Los asistentes de IA no escuchan audio: sin texto, para ellos la entrevista no existe
          name: 'transcripcion',
          label: 'Transcripción',
          type: 'textarea',
          admin: {
            rows: 12,
            description:
              'Lo que se dijo, en texto. Al subir el audio se completa sola con IA, si el servidor tiene la clave: revisá los nombres. Un párrafo por intervención, separados por una línea en blanco. Si un párrafo empieza con "Nombre:", el nombre sale en negrita.',
          },
        },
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
            components: {
              Field: '@/sitio/admin/entrevistas/PublicarEntrevista#PublicarEntrevista',
            },
          },
        },
        // Los completa el servidor: en la ficha se leen como texto, y en la lista se pueden sumar como columnas
        {
          name: 'titulo',
          label: 'Entrevista',
          type: 'text',
          admin: {
            readOnly: true,
            components: {
              Field: '@/base/admin/acciones/Acciones#Nada',
              Cell: '@/sitio/admin/destacada/Estrella#CeldaTitulo',
            },
          },
        },
        {
          name: 'publicadaEn',
          label: 'Publicada',
          type: 'date',
          admin: { readOnly: true, components: { Field: '@/base/admin/acciones/Acciones#Nada' } },
        },
        {
          name: 'duracion',
          label: 'Duración',
          type: 'number',
          admin: {
            readOnly: true,
            components: {
              Field: '@/base/admin/acciones/Acciones#Nada',
              Cell: '@/sitio/admin/entrevistas/Duracion#CeldaDuracion',
            },
          },
        },
        {
          name: 'autor',
          label: 'Subida por',
          type: 'relationship',
          relationTo: 'usuarios',
          admin: { readOnly: true, components: { Field: '@/base/admin/acciones/Acciones#Nada' } },
        },
        {
          // El estado en la lista, como etiqueta de color: Payload no deja cambiar cómo se ve su columna
          name: 'estado',
          label: 'Estado',
          type: 'text',
          virtual: true,
          admin: {
            readOnly: true,
            components: {
              Field: '@/base/admin/acciones/Acciones#Nada',
              Cell: '@/sitio/admin/destacada/Columnas#EstadoCelda',
            },
          },
          hooks: { afterRead: [({ data }) => data?._status ?? null] },
        },
        {
          // El nombre de quien la subió, para leerlo en la caja Publicar sin pedir la lista de usuarios
          name: 'subidaPor',
          type: 'text',
          virtual: true,
          admin: { hidden: true, disableListColumn: true },
          hooks: { afterRead: [nombreDelAutor] },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Dónde sale',
      admin: { position: 'sidebar' },
      fields: [
        {
          name: 'programa',
          type: 'relationship',
          relationTo: 'programas',
          required: true,
          index: true,
          admin: { allowCreate: false, allowEdit: false },
        },
        // Se elige con la estrella de la lista de Entrevistas: una sola a la vez (21/12/2026)
        {
          name: 'destacada',
          label: 'Destacada',
          type: 'checkbox',
          admin: {
            components: {
              Field: '@/sitio/admin/destacada/Estrella#AvisoDestacada',
              Cell: '@/sitio/admin/destacada/Estrella#Estrella',
            },
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Más opciones',
      admin: { position: 'sidebar', initCollapsed: true },
      fields: [
        {
          name: 'vistaEnGoogle',
          type: 'ui',
          admin: {
            disableListColumn: true,
            components: { Field: '@/sitio/admin/nota/VistaEnGoogle#VistaEnGoogleEntrevista' },
          },
        },
      ],
    },
    // La dirección sale del título armado (src/base/fields/slug.ts)
    campoSlug((d) => [d.entrevistado, d.tema].filter(Boolean).join(' '), { unique: true }),
    {
      // Entrevistas traídas del WordPress viejo, donde eran audios subidos a una nota. Solo para la importación
      name: 'wordpress',
      label: 'WordPress',
      type: 'group',
      admin: { hidden: true },
      fields: [
        { name: 'idMedio', label: 'Id del audio', type: 'number', unique: true, index: true },
        { name: 'idPost', label: 'Id de la nota', type: 'number' },
      ],
    },
    campoBusqueda(['entrevistado', 'tema', 'resumen']),
  ],
}

function enlaceOpcional(valor: string | null | undefined): true | string {
  if (!valor || /^https:\/\/\S+$/.test(valor)) return true
  return 'Tiene que ser un enlace que empiece con https://'
}
