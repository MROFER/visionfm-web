import { BlocksFeature, lexicalEditor, UploadFeature } from '@payloadcms/richtext-lexical'
import {
  Forbidden,
  type Access,
  type Block,
  type CollectionBeforeChangeHook,
  type CollectionConfig,
  type FieldHook,
  type TextField,
  type Where,
} from 'payload'

import { campoSeo } from '@/base/fields/seo'
import { campoSlug } from '@/base/fields/slug'
import { slugLibre } from '@/base/lib/slug'
import {
  accesoPorArea,
  autorPorDefecto,
  lecturaPublicadoOArea,
  seccionesDe,
  soloPublicaQuienPuede,
  anotarSiEsBorrador,
  type UsuarioConPermisos,
} from '@/base/permisos'
import { campoBusqueda } from '../busqueda/campo'
import { aplicarFlujoEditorial, avisarCambioDeEstado } from '../hooks/flujo-noticias'
import { notaProgramada } from '../hooks/programada'
import { endpointPortada, esLaDePortada } from '../portada/destacada'
import {
  anotarEnConversacion,
  borrarConversacion,
  endpointsConversacion,
} from '../conversacion/servidor'

const usuarioDe = (req: { user?: unknown }) => req.user as UsuarioConPermisos | null

const idDe = (valor: unknown) =>
  valor && typeof valor === 'object' ? (valor as { id: unknown }).id : valor

/** Quien está limitado a ciertas secciones solo edita notas de esas secciones (docs/07, "Cómo se organiza"). */
const editar: Access = (args) => {
  const base = accesoPorArea('noticias', { campoAutor: 'autor' }).update(args)
  const usuario = usuarioDe(args.req)
  const secciones = usuario ? seccionesDe(usuario) : null
  if (!base || !secciones) return base
  const enSecciones: Where = { seccion: { in: secciones } }
  return base === true ? enSecciones : { and: [base as Where, enSecciones] }
}

const soloEnSeccionesPermitidas: CollectionBeforeChangeHook = ({ data, req }) => {
  const usuario = usuarioDe(req)
  const secciones = usuario ? seccionesDe(usuario) : null
  if (
    secciones &&
    data?.seccion !== undefined &&
    !secciones.map(String).includes(String(idDe(data.seccion)))
  ) {
    throw new Forbidden(req.t)
  }
  return data
}

/**
 * La nota es siempre de quien la crea: nadie cambia el autor, ni un editor (21/12/2026). Y solo quien la
 * escribió elige si sale con su firma o como Redacción. Las importaciones, sin usuario, traen los suyos.
 */
const autorYFirmaFijos: CollectionBeforeChangeHook = ({ data, originalDoc, req, operation }) => {
  if (operation !== 'update' || !req.user || !originalDoc) return data
  const autor = idDe(originalDoc.autor) ?? null
  data.autor = autor
  if (autor == null || String(autor) !== String(req.user.id))
    data.firma = originalDoc.firma ?? 'autor'
  return data
}

/**
 * Dos notas de la misma sección no pueden tener la misma dirección: si el slug ya está usado, se le suma
 * `-2`, `-3`… en vez de dar error al guardar.
 */
export const slugSinRepetir: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const slug = data?.slug as string | undefined
  const seccion = idDe(data?.seccion ?? originalDoc?.seccion)
  if (!slug || seccion === undefined || seccion === null) return data
  // La búsqueda corre los hooks de la colección, y `anotarSiEsBorrador` pisaría lo que se anotó para este
  // guardado: se guarda y se repone
  const guardandoBorrador = req.context.guardandoBorrador
  const otras = await req.payload.find({
    collection: 'noticias',
    where: {
      and: [
        { seccion: { equals: seccion } },
        { or: [{ slug: { equals: slug } }, { slug: { like: `${slug}-` } }] },
        ...(originalDoc?.id !== undefined ? [{ id: { not_equals: originalDoc.id } }] : []),
      ],
    },
    select: { slug: true },
    depth: 0,
    limit: 0,
    pagination: false,
    overrideAccess: true,
    req,
  })
  req.context.guardandoBorrador = guardandoBorrador
  return {
    ...data,
    slug: slugLibre(
      slug,
      otras.docs.map((d) => d.slug as string),
    ),
  }
}

/** Cuántas secciones además de la principal puede tener una nota. */
export const OTRAS_SECCIONES = 2

/** Las otras secciones van sin la principal y sin repetirse. */
export const sinRepetirLaPrincipal: FieldHook = ({ value, siblingData }) => {
  if (!Array.isArray(value)) return value
  const principal = String(idDe((siblingData as { seccion?: unknown } | undefined)?.seccion) ?? '')
  const vistas = new Set<string>()
  return value.filter((v) => {
    const id = String(idDe(v))
    if (id === principal || vistas.has(id)) return false
    vistas.add(id)
    return true
  })
}

const epigrafe: TextField = { name: 'epigrafe', label: 'Epígrafe', type: 'text' }

/** Galería dentro del texto: de 2 a 12 fotos que se pasan con flechas, cada una con su epígrafe. */
const Galeria: Block = {
  slug: 'galeria',
  interfaceName: 'BloqueGaleria',
  labels: { singular: 'Galería', plural: 'Galerías' },
  fields: [
    {
      name: 'fotos',
      type: 'array',
      required: true,
      minRows: 2,
      maxRows: 12,
      labels: { singular: 'Foto', plural: 'Fotos' },
      fields: [{ name: 'foto', type: 'upload', relationTo: 'medios', required: true }, epigrafe],
    },
  ],
}

/**
 * Una entrevista de la radio dentro del texto, donde la redacción la quiera (opción B de
 * bocetos/entrevista-en-noticia.png, 17/12/2026): en la nota va el reproductor de la entrevista.
 */
const EntrevistaEnTexto: Block = {
  slug: 'entrevista',
  interfaceName: 'BloqueEntrevista',
  labels: { singular: 'Entrevista', plural: 'Entrevistas' },
  fields: [
    {
      name: 'entrevista',
      type: 'relationship',
      relationTo: 'entrevistas',
      required: true,
      admin: {
        description:
          'Se busca por nombre. Solo se ve en la nota cuando la entrevista está publicada.',
      },
    },
  ],
}

// docs/04-esquema.md (noticias) y docs/03-flujos.md (P2, flujo editorial)
export const Noticias: CollectionConfig = {
  slug: 'noticias',
  labels: { singular: 'Nota', plural: 'Noticias' },
  admin: {
    group: 'Noticias',
    useAsTitle: 'titulo',
    // La estrella elige la nota grande del Inicio; esas columnas quedan fijas (estilo.scss)
    defaultColumns: [
      'enPortada',
      'titulo',
      'seccion',
      'autor',
      'estadoEditorial',
      'fechaPublicacion',
    ],
    components: {
      beforeListTable: ['@/sitio/admin/destacada/ModoDestacada#ModoPortada'],
      // "Editar" no parece un lugar: junto a Versiones, la pestaña de la nota se llama Nota (21/12/2026)
      views: { edit: { default: { tab: { label: 'Nota' } } } },
      // Guardar y publicar van en la caja Publicar, según quién mira (src/sitio/admin/nota/PublicarNota.tsx)
      edit: {
        SaveDraftButton: '@/base/admin/acciones/Acciones#Nada',
        PublishButton: '@/base/admin/acciones/Acciones#Nada',
        // Bajo el título, las fechas que ve el lector en vez de las internas del sistema
        Status: '@/sitio/admin/nota/EstadoDeLaNota#EstadoDeLaNota',
      },
    },
  },
  defaultSort: '-fechaPublicacion',
  endpoints: [notaProgramada, endpointPortada, ...endpointsConversacion],
  versions: { drafts: { schedulePublish: true }, maxPerDoc: 50 },
  access: {
    ...accesoPorArea('noticias', { campoAutor: 'autor' }),
    read: lecturaPublicadoOArea('noticias'),
    update: editar,
  },
  hooks: {
    beforeOperation: [anotarSiEsBorrador],
    beforeChange: [
      autorPorDefecto(),
      autorYFirmaFijos,
      soloEnSeccionesPermitidas,
      slugSinRepetir,
      soloPublicaQuienPuede('noticias'),
      aplicarFlujoEditorial,
    ],
    afterChange: [avisarCambioDeEstado, anotarEnConversacion],
    beforeDelete: [borrarConversacion],
  },
  indexes: [
    { fields: ['seccion', 'slug'], unique: true },
    { fields: ['seccion', 'fechaPublicacion'] },
  ],
  fields: [
    // A la izquierda la nota; a la derecha publicar, dónde sale y, cerrado, lo que se completa solo
    // (21/12/2026). Las secciones son solo visuales: no cambian los datos.
    {
      type: 'collapsible',
      label: 'La nota',
      fields: [
        {
          name: 'titulo',
          label: 'Título',
          type: 'text',
          required: true,
          maxLength: 120,
          // En la lista abre la nota, aunque la estrella vaya primero
          admin: { components: { Cell: '@/sitio/admin/destacada/Estrella#CeldaTitulo' } },
        },
        { name: 'bajada', type: 'textarea', required: true, minLength: 80, maxLength: 280 },
        {
          name: 'foto',
          label: 'Foto principal',
          type: 'upload',
          relationTo: 'medios',
          required: true,
          admin: { description: 'Va arriba de la nota y en su tarjeta de la portada.' },
        },
        { name: 'epigrafe', label: 'Epígrafe de la foto', type: 'text' },
        {
          name: 'entrevista',
          label: 'Entrevista de la radio',
          type: 'relationship',
          relationTo: 'entrevistas',
          admin: {
            allowCreate: false,
            allowEdit: false,
            description:
              'Su reproductor va arriba del texto. Para ponerla en otro lugar, en el texto escribí "/" y elegí «Entrevista».',
          },
        },
        {
          name: 'cuerpo',
          type: 'richText',
          required: true,
          // Además del texto, fotos sueltas con su epígrafe, galerías y entrevistas de la radio, donde la redacción
          // quiera ponerlas.
          // Todo queda dentro del texto de la nota: no hay tablas nuevas en la base.
          editor: lexicalEditor({
            admin: {
              hideGutter: true,
              placeholder:
                'Empezá a escribir, o escribí "/" para sumar fotos, galerías y entrevistas…',
            },
            features: ({ defaultFeatures }) => [
              ...defaultFeatures.filter((f) => f.key !== 'upload'),
              UploadFeature({ collections: { medios: { fields: [epigrafe] } } }),
              BlocksFeature({ blocks: [Galeria, EntrevistaEnTexto] }),
            ],
          }),
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Publicar',
      admin: { position: 'sidebar' },
      fields: [
        {
          name: 'estadoEditorial',
          label: 'Estado',
          type: 'select',
          required: true,
          defaultValue: 'borrador',
          index: true,
          options: [
            { label: 'Borrador', value: 'borrador' },
            { label: 'En revisión', value: 'en-revision' },
            { label: 'Devuelta', value: 'devuelta' },
            { label: 'Aprobada', value: 'aprobada' },
            { label: 'Publicada', value: 'publicada' },
          ],
          admin: {
            components: {
              Field: '@/sitio/admin/nota/PublicarNota#PublicarNota',
              // En la lista, como etiqueta de color
              Cell: '@/sitio/admin/destacada/Columnas#EstadoNotaCelda',
            },
          },
        },
        {
          name: 'fechaPublicacion',
          label: 'Fecha de publicación',
          type: 'date',
          index: true,
          // La pone el servidor al publicar (o a la hora programada); no se elige a mano (21/12/2026). En la
          // lista, corta: 21/12/2026 16:55
          admin: { hidden: true, date: { displayFormat: 'dd/MM/yyyy HH:mm' } },
        },
        {
          name: 'comentarioEditor',
          label: 'Comentario del editor',
          type: 'textarea',
          // Se escribe al devolver, desde la caja Publicar
          admin: { hidden: true },
        },
        {
          name: 'aprobadoPor',
          label: 'Aprobada por',
          type: 'relationship',
          relationTo: 'usuarios',
          // Los pone el servidor; la caja Publicar dice quién publicó
          admin: { hidden: true },
        },
        {
          name: 'publicadoPor',
          label: 'Publicada por',
          type: 'relationship',
          relationTo: 'usuarios',
          admin: { hidden: true },
        },
        {
          // Con la firma de quien la escribió (su nombre en el equipo) o como Redacción. Se elige en la
          // caja Publicar y solo la cambia quien la escribió
          name: 'firma',
          label: 'Firma en el sitio',
          type: 'select',
          defaultValue: 'autor',
          options: [
            { label: 'Con mi firma', value: 'autor' },
            { label: 'Redacción', value: 'redaccion' },
          ],
          admin: { hidden: true },
        },
      ],
    },
    {
      // Lo último de la conversación con el editor; la conversación entera se abre en un panel al costado
      name: 'conversacion',
      type: 'ui',
      admin: {
        position: 'sidebar',
        components: { Field: '@/sitio/admin/nota/Conversacion#Conversacion' },
      },
    },
    {
      type: 'collapsible',
      label: 'Dónde sale',
      admin: { position: 'sidebar' },
      fields: [
        {
          name: 'seccion',
          label: 'Sección',
          type: 'relationship',
          relationTo: 'secciones',
          required: true,
          admin: { allowCreate: false, allowEdit: false },
        },
        {
          // Una nota puede salir también en otras secciones: un suceso policial que además es local (21/12/2026).
          // Al filtrar por una de ellas aparece ahí con ese nombre. Quien está limitado a ciertas secciones
          // puede sumar cualquiera: el permiso para editar la nota depende solo de la principal
          name: 'otrasSecciones',
          label: 'También en',
          type: 'relationship',
          relationTo: 'secciones',
          hasMany: true,
          maxRows: OTRAS_SECCIONES,
          filterOptions: ({ siblingData }) => {
            const principal = idDe((siblingData as { seccion?: unknown } | undefined)?.seccion)
            return principal ? { id: { not_equals: principal } } : true
          },
          hooks: { beforeValidate: [sinRepetirLaPrincipal] },
          admin: {
            allowCreate: false,
            allowEdit: false,
            placeholder: `Opcional, hasta ${OTRAS_SECCIONES} más`,
          },
        },
        {
          // La nota grande del Inicio: se elige con la estrella de la lista y se guarda en Portada (22/12/2026)
          name: 'enPortada',
          label: 'Portada',
          type: 'checkbox',
          virtual: true,
          admin: {
            disableBulkEdit: true,
            components: {
              Field: '@/sitio/admin/destacada/Estrella#AvisoPortada',
              Cell: '@/sitio/admin/destacada/Estrella#EstrellaPortada',
            },
          },
          hooks: { afterRead: [esLaDePortada] },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Más opciones',
      admin: {
        position: 'sidebar',
        initCollapsed: true,
      },
      fields: [
        campoSlug('titulo', {
          admin: {
            position: undefined,
            components: { Field: '@/sitio/admin/nota/DireccionDeLaNota#DireccionDeLaNota' },
          },
        }),
        {
          name: 'vistaEnGoogle',
          type: 'ui',
          admin: { components: { Field: '@/sitio/admin/nota/VistaEnGoogle#VistaEnGoogle' } },
        },
        {
          type: 'collapsible',
          label: 'Personalizar para Google y redes',
          admin: { initCollapsed: true },
          fields: [{ ...campoSeo, label: false, admin: {} }],
        },
        {
          name: 'fechaActualizacion',
          label: 'Actualizada',
          type: 'date',
          // Se pone sola al publicar una corrección y se lee debajo del título (21/12/2026)
          admin: { hidden: true },
        },
        {
          name: 'autor',
          type: 'relationship',
          relationTo: 'usuarios',
          // Es siempre quien la crea; la caja Publicar dice "Escrita por…" (21/12/2026)
          admin: { hidden: true },
        },
        {
          // Notas traídas del WordPress viejo: el id permite volver a correr la migración sin duplicar
          name: 'wordpress',
          label: 'WordPress',
          type: 'group',
          admin: {
            readOnly: true,
            condition: (data) => Boolean(data?.wordpress?.idPost),
          },
          fields: [
            { name: 'idPost', label: 'Id del post', type: 'number', unique: true, index: true },
            { name: 'enlace', label: 'Dirección vieja', type: 'text' },
            { name: 'modificada', label: 'Última modificación allá', type: 'date' },
            { name: 'importada', label: 'Importada', type: 'date' },
          ],
        },
      ],
    },
    campoBusqueda(['titulo', 'bajada', 'cuerpo']),
  ],
}
