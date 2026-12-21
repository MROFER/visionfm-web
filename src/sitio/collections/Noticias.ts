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
      admin: { description: 'Se busca por nombre. Solo se ve en la nota cuando la entrevista está publicada.' },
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
    defaultColumns: ['titulo', 'seccion', 'autor', 'estadoEditorial', 'fechaPublicacion'],
  },
  defaultSort: '-fechaPublicacion',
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
      soloEnSeccionesPermitidas,
      soloPublicaQuienPuede('noticias'),
      aplicarFlujoEditorial,
    ],
    afterChange: [avisarCambioDeEstado],
  },
  indexes: [
    { fields: ['seccion', 'slug'], unique: true },
    { fields: ['seccion', 'fechaPublicacion'] },
  ],
  fields: [
    { name: 'titulo', label: 'Título', type: 'text', required: true, maxLength: 120 },
    campoSlug('titulo', {
      admin: { description: 'Único dentro de la sección; cambiarlo cambia la URL.' },
    }),
    { name: 'bajada', type: 'textarea', required: true, minLength: 80, maxLength: 280 },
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
          placeholder: 'Empezá a escribir, o escribí "/" para sumar fotos, galerías y entrevistas…',
        },
        features: ({ defaultFeatures }) => [
          ...defaultFeatures.filter((f) => f.key !== 'upload'),
          UploadFeature({ collections: { medios: { fields: [epigrafe] } } }),
          BlocksFeature({ blocks: [Galeria, EntrevistaEnTexto] }),
        ],
      }),
    },
    { name: 'foto', type: 'upload', relationTo: 'medios', required: true },
    { name: 'epigrafe', label: 'Epígrafe', type: 'text' },
    {
      name: 'seccion',
      label: 'Sección',
      type: 'relationship',
      relationTo: 'secciones',
      required: true,
      admin: {
        position: 'sidebar',
        description: 'La principal: la que se ve en Todas y la que va en la dirección de la nota.',
      },
    },
    {
      // Una nota puede salir también en otras secciones: un suceso policial que además es local (21/12/2026).
      // Al filtrar por una de ellas aparece ahí con ese nombre. Quien está limitado a ciertas secciones
      // puede sumar cualquiera: el permiso para editar la nota depende solo de la principal
      name: 'otrasSecciones',
      label: 'Otras secciones',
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
        position: 'sidebar',
        description: `Hasta ${OTRAS_SECCIONES} más donde también aparece la nota.`,
      },
    },
    { name: 'autor', type: 'relationship', relationTo: 'usuarios', admin: { position: 'sidebar' } },
    {
      name: 'entrevista',
      type: 'relationship',
      relationTo: 'entrevistas',
      admin: {
        position: 'sidebar',
        description:
          'Su reproductor va arriba del texto. Para ponerla en otro lugar, en el texto escribí "/" y elegí «Entrevista».',
      },
    },
    {
      name: 'fechaPublicacion',
      label: 'Fecha de publicación',
      type: 'date',
      index: true,
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'fechaActualizacion',
      label: 'Actualizada',
      type: 'date',
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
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
      admin: { position: 'sidebar' },
    },
    {
      name: 'comentarioEditor',
      label: 'Comentario del editor',
      type: 'textarea',
      admin: { description: 'Motivo al devolver la nota; lo ve el autor.' },
    },
    {
      name: 'aprobadoPor',
      type: 'relationship',
      relationTo: 'usuarios',
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'publicadoPor',
      type: 'relationship',
      relationTo: 'usuarios',
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'destacada',
      type: 'checkbox',
      admin: { position: 'sidebar', description: 'Candidata a destacada.' },
    },
    campoSeo,
    {
      // Notas traídas del WordPress viejo: el id permite volver a correr la migración sin duplicar
      name: 'wordpress',
      label: 'WordPress',
      type: 'group',
      admin: {
        position: 'sidebar',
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
    campoBusqueda(['titulo', 'bajada', 'cuerpo']),
  ],
}
