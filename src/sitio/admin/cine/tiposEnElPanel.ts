import type { CollectionConfig, Config, Field } from 'payload'

const T = '@/sitio/admin/cine/Tipos'
const NADA = '@/base/admin/acciones/Acciones#Nada'

/** Los campos del módulo que la ficha reordena; los que sume después van al final, como vengan. */
const CONOCIDOS = ['nombre', 'butacas', 'dias', 'canales', 'pideCodigo', 'codigos', 'enVenta']

const nombreDe = (f: Field) => ('name' in f ? f.name : undefined)
const conAdmin = (f: Field, admin: Record<string, unknown>) =>
  ({ ...f, admin: { ...('admin' in f ? f.admin : undefined), ...admin } }) as Field

/** Un título de sección dentro de la ficha (La entrada, Convenio…). No guarda nada ni va en la lista. */
const seccion = (name: string, titulo: string): Field => ({
  name,
  type: 'ui',
  admin: {
    disableListColumn: true,
    components: { Field: { path: `${T}#Seccion`, clientProps: { titulo } } },
  },
})

/** Una columna de la lista armada con lo que ya trae cada tipo. En la ficha no se ve. */
const columna = (name: string, label: string, Cell: string): Field => ({
  name,
  label,
  type: 'text',
  virtual: true,
  admin: {
    disableBulkEdit: true,
    disableListFilter: true,
    components: { Field: NADA, Cell: `${T}#${Cell}` },
  },
})

/** El grupo sin nombre del módulo con un precio por formato (2D, 3D). */
const esPrecio = (f: Field) =>
  f.type === 'group' && !nombreDe(f) && String(f.admin?.className ?? '').includes('ec-precios')

/**
 * Tipos de entrada como en el boceto aprobado el 23/12/2026. La colección es del módulo de entradas
 * (@mrofer/entradas-cine): acá solo cambia cómo se ve en el panel, no lo que se guarda.
 *
 * - La lista, sin buscador, columnas ni filtros: Nombre (con "Entran 2" o "Pide código" abajo), el precio
 *   de cada formato, Días, Se vende y Estado. El orden en que se ofrecen se cambia arrastrando.
 * - La ficha, en secciones dentro de una caja: La entrada, Precio (como lo arma el módulo), Cuándo y
 *   dónde se vende, Convenio y Estado. "En venta" y "Solo para funciones especiales" dejan la columna de
 *   al lado y van al final.
 *
 * Si el módulo cambia y falta alguno de sus campos, la colección queda como la arma él.
 */
function ajustar(c: CollectionConfig): CollectionConfig {
  const campo = (nombre: string) => c.fields.find((f) => nombreDe(f) === nombre)
  const [nombre, butacas, dias, canales, pideCodigo, codigos, enVenta] = CONOCIDOS.map(campo)
  const precio = c.fields.find(esPrecio)
  if (!nombre || !butacas || !dias || !canales || !pideCodigo || !codigos || !enVenta || !precio)
    return c
  if (precio.type !== 'group') return c

  // Desde el módulo 0.3: el tipo que se ofrece solo en las funciones que lo eligen (una avant-première)
  const especial = campo('especial')

  const precios = precio.fields.flatMap((f) => nombreDe(f) ?? [])
  const resto = c.fields.filter(
    (f) => f !== precio && f !== especial && !CONOCIDOS.includes(nombreDe(f) ?? ''),
  )
  const descripcion = c.admin?.description
  const fijas = ['nombre', ...precios, 'dias', 'seVende', 'estado']

  return {
    ...c,
    admin: {
      ...c.admin,
      defaultColumns: fijas,
      description:
        typeof descripcion === 'string' && c.orderable
          ? `${descripcion} Arrastrá ⠿ para cambiar el orden en que se ofrecen.`
          : descripcion,
      components: {
        ...c.admin?.components,
        beforeListTable: [
          ...(c.admin?.components?.beforeListTable ?? []),
          {
            // Las columnas siempre a la vista y la lista en el orden en que se ofrecen
            path: '@/sitio/admin/destacada/Columnas#ColumnasFijas',
            clientProps: {
              fijas,
              fuera: ['id', 'createdAt', 'updatedAt'],
              orden: c.orderable ? '_order' : undefined,
            },
          },
        ],
      },
    },
    fields: [
      seccion('seccionEntrada', 'La entrada'),
      {
        type: 'row',
        fields: [
          conAdmin(nombre, {
            width: '70%',
            components: {
              ...('admin' in nombre ? nombre.admin?.components : undefined),
              Cell: `${T}#CeldaNombre`,
            },
          }),
          conAdmin(butacas, { width: '30%', disableListColumn: true }),
        ],
      },
      // El precio va como lo arma el módulo: el título, la ayuda y una fila por formato
      conAdmin(precio, { className: `${precio.admin?.className ?? ''} mp-seccion-grupo`.trim() }),
      seccion('seccionVenta', 'Cuándo y dónde se vende'),
      {
        ...conAdmin(dias, {
          components: {
            ...('admin' in dias ? dias.admin?.components : undefined),
            Cell: `${T}#CeldaDias`,
          },
        }),
        label: 'Días',
      } as Field,
      {
        ...conAdmin(canales, {
          className: 'mp-grupo-simple',
          hideGutter: true,
          disableListColumn: true,
        }),
        label: 'Dónde',
      } as Field,
      seccion('seccionConvenio', 'Convenio'),
      {
        ...conAdmin(pideCodigo, {
          description:
            'Para socios o empresas con convenio: al comprar se pide uno de los códigos que cargues.',
          disableListColumn: true,
        }),
        label: 'Pide un código de convenio',
      } as Field,
      conAdmin(codigos, { disableListColumn: true }),
      seccion('seccionEstado', 'Estado'),
      conAdmin(enVenta, {
        position: undefined,
        description: 'Si lo desmarcás, deja de ofrecerse. Lo ya vendido sigue igual.',
        disableListColumn: true,
      }),
      ...(especial ? [conAdmin(especial, { position: undefined, disableListColumn: true })] : []),
      ...resto,
      columna('seVende', 'Se vende', 'CeldaSeVende'),
      columna('estado', 'Estado', 'CeldaEstado'),
    ],
  }
}

/** Después del módulo de entradas, en los plugins de payload.config.ts. */
export function tiposEnElPanel(config: Config): Config {
  return {
    ...config,
    collections: (config.collections ?? []).map((c) =>
      c.slug === 'tiposEntrada' ? ajustar(c) : c,
    ),
  }
}
