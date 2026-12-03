/**
 * Permisos por área y acción (docs/07-permisos-y-publicidad.md).
 * Etapa 1: los 8 roles de fábrica están fijos en este archivo. En la etapa 2 pasan a la colección `roles`.
 */

export const AREAS = [
  'radio',
  'noticias',
  'cinevision',
  'institucional',
  'publicidad',
  'sistema',
  // Módulo de entradas de Cinevisión (docs/11-modulo-entradas.md, sección 8)
  'entradas',
  'puerta',
] as const
export type Area = (typeof AREAS)[number]

export const ACCIONES = [
  'ver',
  'crear',
  'editarPropio',
  'editarTodo',
  'publicar',
  'aprobar',
  'borrar',
] as const
export type Accion = (typeof ACCIONES)[number]

export type Permisos = Record<Area, readonly Accion[]>

export const ROLES = [
  'owner',
  'administrador',
  'manager',
  'editor',
  'periodista',
  'colaborador',
  'cinevision',
  'comercial',
  'boleteria',
  'puerta',
] as const
export type Rol = (typeof ROLES)[number]

export const NOMBRES_ROL: Record<Rol, string> = {
  owner: 'Owner',
  administrador: 'Administrador',
  manager: 'Manager',
  editor: 'Editor',
  periodista: 'Periodista',
  colaborador: 'Colaborador',
  cinevision: 'Cinevisión',
  comercial: 'Comercial',
  boleteria: 'Boletería',
  puerta: 'Puerta',
}

const TODO: readonly Accion[] = ACCIONES
const NADA: readonly Accion[] = []
const GESTION: readonly Accion[] = [
  'ver',
  'crear',
  'editarPropio',
  'editarTodo',
  'publicar',
  'aprobar',
]
const PROPIO: readonly Accion[] = ['ver', 'crear', 'editarPropio']
/** En Puerta, ver es la lista de la función y crear es marcar un ingreso: no hay más acciones. */
const PUERTA: readonly Accion[] = ['ver', 'crear']

const todasLasAreas = (acciones: readonly Accion[]): Permisos =>
  Object.fromEntries(AREAS.map((area) => [area, acciones])) as Permisos

export const PERMISOS_DE_FABRICA: Record<Rol, Permisos> = {
  owner: todasLasAreas(TODO),
  administrador: todasLasAreas(TODO),
  manager: { ...todasLasAreas(GESTION), sistema: NADA, puerta: PUERTA },
  editor: {
    ...todasLasAreas(NADA),
    noticias: TODO,
    radio: ['ver', 'crear', 'editarPropio', 'editarTodo', 'publicar'],
    // Ve los mensajes de formularios, que viven en Institucional
    institucional: ['ver'],
  },
  periodista: { ...todasLasAreas(NADA), noticias: PROPIO, radio: PROPIO },
  colaborador: { ...todasLasAreas(NADA), noticias: PROPIO },
  // Todo lo del módulo de entradas salvo borrar, que no existe: una orden se anula o se devuelve
  cinevision: { ...todasLasAreas(NADA), cinevision: TODO, entradas: GESTION, puerta: PUERTA },
  comercial: { ...todasLasAreas(NADA), publicidad: TODO, institucional: ['ver'] },
  // Vende en el mostrador, anula una venta propia del día y valida entradas. No ve el resto de Cinevisión
  boleteria: { ...todasLasAreas(NADA), entradas: PROPIO, puerta: PUERTA },
  puerta: { ...todasLasAreas(NADA), puerta: PUERTA },
}

/** Roles que se pueden asignar desde el panel. Owner solo se obtiene por transferencia de titularidad. */
export const ROLES_ASIGNABLES: readonly Rol[] = ROLES.filter((rol) => rol !== 'owner')
