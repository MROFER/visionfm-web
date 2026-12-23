import type { CollectionConfig } from 'payload'

import { campoSlug } from '@/base/fields/slug'
import { accesoPorArea } from '@/base/permisos'
import { choquesCon, DIAS, horarioCorto, validarHorario, type Horario } from '../lib/grilla'

const NOMBRES_DIA: Record<(typeof DIAS)[number], string> = {
  lun: 'Lunes',
  mar: 'Martes',
  mie: 'Miércoles',
  jue: 'Jueves',
  vie: 'Viernes',
  sab: 'Sábado',
  dom: 'Domingo',
}

// docs/04-esquema.md (programas)
export const Programas: CollectionConfig = {
  slug: 'programas',
  labels: { singular: 'Programa', plural: 'Programas' },
  admin: {
    group: 'Radio',
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'horario', 'activo'],
    components: { beforeListTable: ['@/sitio/admin/destacada/Columnas#ColumnasProgramas'] },
  },
  access: accesoPorArea('radio', { lecturaPublica: true }),
  fields: [
    // Una sola columna (22/12/2026): Activo arriba, junto al nombre; la dirección no se muestra
    {
      type: 'row',
      fields: [
        { name: 'nombre', type: 'text', required: true },
        {
          name: 'activo',
          type: 'checkbox',
          defaultValue: true,
          label: 'Sale en la grilla',
          // Interruptor a la altura del campo del nombre (estilo.scss)
          admin: {
            className: 'mp-interruptor mp-interruptor--junto',
            width: '30%',
            components: { Cell: '@/sitio/admin/destacada/Columnas#EnGrillaCelda' },
          },
        },
      ],
    },
    campoSlug('nombre', { unique: true }),
    // Para la lista: los horarios en una línea ("Lun a Vie 07:00–09:00 · Sáb 10:00–12:00")
    {
      name: 'horario',
      type: 'text',
      virtual: true,
      admin: {
        readOnly: true,
        disableListFilter: true,
        components: { Field: '@/base/admin/acciones/Acciones#Nada' },
      },
      hooks: {
        afterRead: [({ data }) => horarioCorto(data?.horarios as Horario[] | undefined)],
      },
    },
    { name: 'descripcion', label: 'Descripción', type: 'textarea' },
    { name: 'conductores', type: 'relationship', relationTo: 'equipo', hasMany: true },
    { name: 'foto', type: 'upload', relationTo: 'medios' },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'medios',
      admin: {
        description:
          'Cuadrado. Va chico y redondo junto al nombre del programa, en el reproductor de entrevistas. Sin logo va la foto.',
      },
    },
    {
      name: 'horarios',
      type: 'array',
      required: true,
      minRows: 1,
      admin: { description: 'Un horario que cruza la medianoche se carga como dos filas.' },
      fields: [
        {
          name: 'dias',
          label: 'Días',
          type: 'select',
          hasMany: true,
          required: true,
          options: DIAS.map((value) => ({ label: NOMBRES_DIA[value], value })),
        },
        {
          name: 'inicio',
          type: 'text',
          required: true,
          admin: { placeholder: '07:00', width: '50%' },
        },
        {
          name: 'fin',
          type: 'text',
          required: true,
          admin: { placeholder: '09:00', width: '50%' },
        },
      ],
      validate: async (valor, { req, id, siblingData }) => {
        const horarios = (valor ?? []) as Horario[]
        for (const h of horarios) {
          const error = validarHorario(h)
          if (error) return error
        }
        if ((siblingData as { activo?: boolean })?.activo === false) return true

        const { docs } = await req.payload.find({
          collection: 'programas',
          where: { activo: { not_equals: false }, ...(id ? { id: { not_equals: id } } : {}) },
          pagination: false,
          depth: 0,
          req,
        })
        const choques = choquesCon(
          horarios,
          docs.map((d) => ({ nombre: d.nombre, horarios: (d.horarios ?? []) as Horario[] })),
        )
        return choques.length ? `Se superpone con: ${choques.join(', ')}.` : true
      },
    },
  ],
}
