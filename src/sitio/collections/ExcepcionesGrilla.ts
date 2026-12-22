import {
  ValidationError,
  type CollectionBeforeChangeHook,
  type CollectionBeforeValidateHook,
  type CollectionConfig,
} from 'payload'

import { accesoPorArea } from '@/base/permisos'
import { aMinutos, esHora, fechaMontevideo, franjasSePisan } from '../lib/grilla'

const hora = (valor: unknown) => (esHora(valor) ? true : 'Formato HH:MM, por ejemplo 15:30.')

const idDe = (valor: unknown) =>
  valor && typeof valor === 'object' ? (valor as { id: number }).id : (valor as number | null)

/** Con un programa elegido y sin título (la API, la semilla), lo que sale es ese programa. */
const queSaleSegunPrograma: CollectionBeforeValidateHook = ({ data }) => {
  if (data && data.programa && !data.titulo) data.queSale = 'programa'
  return data
}

/**
 * Guarda solo lo que corresponde a lo elegido en "¿Qué sale al aire?": un programa de la grilla (con su nombre como
 * título, para la lista) o algo especial con su título. Y no deja que dos cambios del mismo día se pisen,
 * porque el sitio no sabría cuál mostrar.
 */
const ordenarYSinPisarse: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const queSale = data.queSale ?? (data.programa ? 'programa' : 'especial')
  if (queSale === 'programa') {
    const programa = idDe(data.programa)
    if (!programa) {
      throw new ValidationError({
        collection: 'excepcionesGrilla',
        errors: [{ path: 'programa', message: 'Elegí qué programa sale.' }],
      })
    }
    const elegido = await req.payload
      .findByID({ collection: 'programas', id: programa, depth: 0, select: { nombre: true }, req })
      .catch(() => null)
    data.titulo = elegido?.nombre ?? data.titulo ?? ''
  } else {
    data.programa = null
  }
  delete data.queSale

  const fecha = data.fecha ?? originalDoc?.fecha
  const inicio = data.inicio ?? originalDoc?.inicio
  const fin = data.fin ?? originalDoc?.fin
  if (fecha && esHora(inicio) && esHora(fin)) {
    const dia = fechaMontevideo(new Date(fecha))
    // Margen de un día a cada lado: el panel puede guardar la fecha a otra hora según la zona del navegador
    const desde = new Date(Date.parse(`${dia}T00:00:00Z`) - 24 * 3600_000).toISOString()
    const hasta = new Date(Date.parse(`${dia}T23:59:59Z`) + 24 * 3600_000).toISOString()
    const { docs } = await req.payload.find({
      collection: 'excepcionesGrilla',
      where: {
        and: [
          { fecha: { greater_than_equal: desde } },
          { fecha: { less_than_equal: hasta } },
          ...(originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : []),
        ],
      },
      depth: 0,
      limit: 100,
      overrideAccess: true,
      req,
    })
    const pisado = docs.find(
      (d) => fechaMontevideo(new Date(d.fecha)) === dia && franjasSePisan(d, { inicio, fin }),
    )
    if (pisado) {
      throw new ValidationError({
        collection: 'excepcionesGrilla',
        errors: [
          {
            path: 'inicio',
            message: `Se pisa con otro cambio de ese día: «${pisado.titulo || 'sin título'}», de ${pisado.inicio} a ${pisado.fin}.`,
          },
        ],
      })
    }
  }
  return data
}

// docs/04-esquema.md (excepcionesGrilla): partidos, feriados o coberturas que reemplazan la grilla. El
// formulario arranca por qué sale; después el día y el horario, con lo que tapa (21/12/2026)
export const ExcepcionesGrilla: CollectionConfig = {
  slug: 'excepcionesGrilla',
  // "Excepciones de grilla" sonaba técnico (21/12/2026)
  labels: { singular: 'Cambio de programación', plural: 'Cambios de programación' },
  admin: {
    group: 'Radio',
    useAsTitle: 'titulo',
    defaultColumns: ['fecha', 'inicio', 'fin', 'titulo'],
  },
  defaultSort: '-fecha',
  access: accesoPorArea('radio', { lecturaPublica: true }),
  hooks: { beforeValidate: [queSaleSegunPrograma], beforeChange: [ordenarYSinPisarse] },
  fields: [
    {
      // No se guarda: sale de si hay un programa elegido, y decide qué campos se ven
      name: 'queSale',
      label: '¿Qué sale al aire?',
      type: 'radio',
      virtual: true,
      // Payload deja los campos virtuales solo para leer, salvo que se diga lo contrario
      admin: { readOnly: false },
      defaultValue: 'especial',
      options: [
        { label: 'Algo especial (un partido, una cobertura…)', value: 'especial' },
        { label: 'Un programa de la grilla', value: 'programa' },
      ],
      hooks: {
        afterRead: [({ siblingData }) => (siblingData?.programa ? 'programa' : 'especial')],
      },
    },
    {
      name: 'titulo',
      label: 'Título',
      type: 'text',
      admin: {
        placeholder: 'Fútbol: Laureles vs. Anglo',
        condition: (_, siblingData) => siblingData?.queSale !== 'programa',
      },
      validate: (
        valor: unknown,
        { siblingData }: { siblingData: { queSale?: string; programa?: unknown } },
      ) =>
        siblingData.queSale === 'programa' || valor || siblingData.programa
          ? true
          : 'Escribí qué sale, por ejemplo "Fútbol: Laureles vs. Anglo".',
    },
    {
      name: 'programa',
      type: 'relationship',
      relationTo: 'programas',
      admin: {
        allowCreate: false,
        allowEdit: false,
        description: 'Sale con su nombre, su foto y su conducción (si no escribís otra abajo).',
        condition: (_, siblingData) => siblingData?.queSale === 'programa',
      },
    },
    {
      name: 'conduccion',
      label: 'Conducción',
      type: 'text',
      admin: {
        description: 'Opcional.',
      },
    },
    {
      name: 'fecha',
      label: 'Día',
      type: 'date',
      required: true,
      index: true,
      admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' } },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'inicio',
          label: 'Desde',
          type: 'text',
          required: true,
          validate: hora,
          admin: { placeholder: '15:00', width: '50%' },
        },
        {
          name: 'fin',
          label: 'Hasta',
          type: 'text',
          required: true,
          admin: { placeholder: '17:00', width: '50%' },
          validate: (valor: unknown, { siblingData }: { siblingData: { inicio?: string } }) => {
            if (!esHora(valor)) return 'Formato HH:MM, por ejemplo 17:00.'
            if (
              valor !== '00:00' &&
              esHora(siblingData.inicio) &&
              aMinutos(valor) <= aMinutos(siblingData.inicio)
            ) {
              return 'El fin tiene que ser después del inicio.'
            }
            return true
          },
        },
      ],
    },
    {
      name: 'reemplaza',
      type: 'ui',
      admin: { components: { Field: '@/sitio/admin/grilla/ReemplazaA#ReemplazaA' } },
    },
  ],
}
