import type { CollectionConfig, Config, Field } from 'payload'
import { describe, expect, it } from 'vitest'

import { tituloNuevo } from '@/base/admin/acciones/nuevo'
import { notasDelTipo, textoDias, textoSeVende } from '@/sitio/admin/cine/textosTipos'
import { tiposEnElPanel } from '@/sitio/admin/cine/tiposEnElPanel'

// Tipos de entrada como los arma el módulo de entradas 0.3, con lo justo para la prueba
const delModulo = (): CollectionConfig => ({
  slug: 'tiposEntrada',
  orderable: true,
  admin: {
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'butacas', 'precio_2d', 'precio_3d', 'dias', 'enVenta'],
    description: 'General, Menores, Jubilados, 2x1… Cada uno con su precio en cada formato.',
  },
  fields: [
    { name: 'nombre', type: 'text', required: true },
    { name: 'butacas', label: 'Personas que entran', type: 'number' },
    {
      type: 'group',
      label: 'Precio',
      admin: { className: 'ec-precios', hideGutter: true },
      fields: [
        { name: 'precio_2d', label: '2D', type: 'number' },
        { name: 'precio_3d', label: '3D', type: 'number' },
      ],
    },
    {
      name: 'dias',
      label: 'Días en que se vende',
      type: 'select',
      hasMany: true,
      options: ['lun'],
    },
    {
      name: 'canales',
      label: 'Se vende',
      type: 'group',
      fields: [
        { name: 'web', type: 'checkbox' },
        { name: 'mostrador', type: 'checkbox' },
      ],
    },
    { name: 'pideCodigo', label: 'Pide código de convenio', type: 'checkbox' },
    { name: 'codigos', type: 'textarea' },
    { name: 'enVenta', label: 'En venta', type: 'checkbox', admin: { position: 'sidebar' } },
    {
      name: 'especial',
      label: 'Solo para funciones especiales',
      type: 'checkbox',
      admin: { position: 'sidebar' },
    },
  ],
})

const ajustada = (c = delModulo()) =>
  tiposEnElPanel({ collections: [c, { slug: 'otra', fields: [] }] } as unknown as Config)
    .collections!
const nombre = (f: Field) => ('name' in f ? f.name : f.type)
const admin = (f: Field) => ('admin' in f ? (f.admin as Record<string, unknown>) : {})

describe('Tipos de entrada en el panel', () => {
  it('la ficha va en secciones, con En venta al final y sin la columna de al lado', () => {
    const [tipos] = ajustada()
    expect(tipos.fields.map(nombre)).toEqual([
      'seccionEntrada',
      'row',
      'group',
      'seccionVenta',
      'dias',
      'canales',
      'seccionConvenio',
      'pideCodigo',
      'codigos',
      'seccionEstado',
      'enVenta',
      'especial',
      'seVende',
      'estado',
    ])
    const fila = tipos.fields[1] as { fields: Field[] }
    expect(fila.fields.map(nombre)).toEqual(['nombre', 'butacas'])
    for (const n of ['enVenta', 'especial']) {
      const campo = tipos.fields.find((f) => nombre(f) === n)!
      expect(admin(campo).position).toBeUndefined()
      expect(admin(campo).disableListColumn).toBe(true)
    }
  })

  it('con el módulo 0.2, sin "Solo para funciones especiales", la ficha queda igual', () => {
    const vieja = delModulo()
    vieja.fields = vieja.fields.filter((f) => nombre(f) !== 'especial')
    expect(ajustada(vieja)[0].fields.map(nombre).slice(-4)).toEqual([
      'seccionEstado',
      'enVenta',
      'seVende',
      'estado',
    ])
  })

  it('el precio queda como lo arma el módulo, con sus campos y su clase', () => {
    const precio = ajustada()[0].fields[2] as { admin: { className: string }; fields: Field[] }
    expect(precio.admin.className).toBe('ec-precios mp-seccion-grupo')
    expect(precio.fields.map(nombre)).toEqual(['precio_2d', 'precio_3d'])
  })

  it('Dónde y Días con sus rótulos nuevos; los textos de convenio y estado, los del boceto', () => {
    const campos = ajustada()[0].fields
    const de = (n: string) => campos.find((f) => nombre(f) === n) as Field & { label?: string }
    expect(de('canales').label).toBe('Dónde')
    expect(de('dias').label).toBe('Días')
    expect(de('pideCodigo').label).toBe('Pide un código de convenio')
    expect(admin(de('enVenta')).description).toBe(
      'Si lo desmarcás, deja de ofrecerse. Lo ya vendido sigue igual.',
    )
  })

  it('la lista: columnas fijas, el orden que se arrastra y la ayuda para arrastrar', () => {
    const [tipos] = ajustada()
    expect(tipos.admin?.defaultColumns).toEqual([
      'nombre',
      'precio_2d',
      'precio_3d',
      'dias',
      'seVende',
      'estado',
    ])
    expect(tipos.admin?.description).toBe(
      'General, Menores, Jubilados, 2x1… Cada uno con su precio en cada formato. Arrastrá ⠿ para cambiar el orden en que se ofrecen.',
    )
    expect(tipos.admin?.components?.beforeListTable).toEqual([
      {
        path: '@/sitio/admin/destacada/Columnas#ColumnasFijas',
        clientProps: {
          fijas: ['nombre', 'precio_2d', 'precio_3d', 'dias', 'seVende', 'estado'],
          fuera: ['id', 'createdAt', 'updatedAt'],
          orden: '_order',
        },
      },
    ])
    const virtuales = tipos.fields.filter((f) => 'virtual' in f && f.virtual)
    expect(virtuales.map(nombre)).toEqual(['seVende', 'estado'])
  })

  it('si el módulo cambia y falta un campo, la colección queda como la arma él', () => {
    const vieja = delModulo()
    vieja.fields = vieja.fields.filter((f) => f.type !== 'group' || nombre(f) === 'canales')
    expect(ajustada(vieja)[0]).toBe(vieja)
  })

  it('un campo nuevo del módulo no se pierde: va al final, antes de las columnas de la lista', () => {
    const conOtro = delModulo()
    conOtro.fields.push({ name: 'nota', type: 'text' })
    expect(ajustada(conOtro)[0].fields.map(nombre).slice(-3)).toEqual(['nota', 'seVende', 'estado'])
  })

  it('no toca las otras colecciones', () => {
    expect(ajustada()[1]).toEqual({ slug: 'otra', fields: [] })
  })
})

describe('textos de la lista de tipos', () => {
  it('días: todos, uno o varios, en el orden de la semana', () => {
    expect(textoDias([])).toBe('Todos los días')
    expect(textoDias(null)).toBe('Todos los días')
    expect(textoDias(['mie'])).toBe('Miércoles')
    expect(textoDias(['dom', 'sab'])).toBe('Sábado y domingo')
    expect(textoDias(['lun', 'mar', 'mie'])).toBe('Lunes, martes y miércoles')
    expect(textoDias(['lun', 'mar', 'mie', 'jue', 'vie', 'sab', 'dom'])).toBe('Todos los días')
  })

  it('dónde se vende', () => {
    expect(textoSeVende({ web: true, mostrador: true })).toBe('Web y mostrador')
    expect(textoSeVende({ web: true, mostrador: false })).toBe('Solo en la web')
    expect(textoSeVende({ web: false, mostrador: true })).toBe('Solo en el mostrador')
    expect(textoSeVende(null)).toBe('—')
  })

  it('lo que va debajo del nombre', () => {
    expect(notasDelTipo({ butacas: 1 })).toBe('')
    expect(notasDelTipo({ butacas: 2 })).toBe('Entran 2')
    expect(notasDelTipo({ butacas: 1, pideCodigo: true })).toBe('Pide código')
    expect(notasDelTipo({ butacas: 2, pideCodigo: true })).toBe('Entran 2 · Pide código')
  })
})

describe('título de una ficha nueva', () => {
  it('nuevo o nueva según la palabra', () => {
    expect(tituloNuevo('Tipo de entrada')).toBe('Nuevo tipo de entrada')
    expect(tituloNuevo('Película')).toBe('Nueva película')
    expect(tituloNuevo('Función')).toBe('Nueva función')
    expect(tituloNuevo('Programa')).toBe('Nuevo programa')
    expect(tituloNuevo('Imagen')).toBe('Nueva imagen')
    expect(tituloNuevo('Cambio de programación')).toBe('Nuevo cambio de programación')
    expect(tituloNuevo('Integrante')).toBe('Nuevo integrante')
    expect(tituloNuevo('Redirección')).toBe('Nueva redirección')
    expect(tituloNuevo('Nota')).toBe('Nueva nota')
  })
})
