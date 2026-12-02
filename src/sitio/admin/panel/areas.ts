// Las áreas del menú del panel (boceto del panel nuevo): cada una junta las colecciones y fichas de su grupo.

export type ClaveIcono =
  | 'inicio'
  | 'noticias'
  | 'radio'
  | 'cine'
  | 'publi'
  | 'insti'
  | 'mensajes'
  | 'archivos'
  | 'sistema'

export type ItemMenu = { nombre: string; href: string }

export type AreaMenu = {
  clave: string
  nombre: string
  icono: ClaveIcono
  /** Para marcar el área en la que se está: las rutas de sus colecciones y fichas */
  items: ItemMenu[]
  nuevo?: ItemMenu
}

type DefArea = {
  clave: string
  nombre: string
  icono: ClaveIcono
  /** El grupo de Payload (`admin.group`) o, para un área de una sola colección, su slug */
  grupo?: string
  colecciones?: string[]
  nuevo?: { coleccion: string; nombre: string }
}

/** El orden y los íconos del boceto. Mensajes tiene su área aunque en Payload esté en Institucional. */
export const AREAS: DefArea[] = [
  {
    clave: 'noticias',
    nombre: 'Noticias',
    icono: 'noticias',
    grupo: 'Noticias',
    nuevo: { coleccion: 'noticias', nombre: 'Nueva nota' },
  },
  {
    clave: 'radio',
    nombre: 'Radio',
    icono: 'radio',
    grupo: 'Radio',
    nuevo: { coleccion: 'entrevistas', nombre: 'Nueva entrevista' },
  },
  {
    clave: 'cine',
    nombre: 'Cinevisión',
    icono: 'cine',
    grupo: 'Cinevisión',
    nuevo: { coleccion: 'peliculas', nombre: 'Nueva película' },
  },
  {
    clave: 'publi',
    nombre: 'Publicidad',
    icono: 'publi',
    grupo: 'Publicidad',
    nuevo: { coleccion: 'anuncios', nombre: 'Nuevo anuncio' },
  },
  {
    clave: 'insti',
    nombre: 'Institucional',
    icono: 'insti',
    grupo: 'Institucional',
    nuevo: { coleccion: 'paginas', nombre: 'Nueva página' },
  },
  { clave: 'mensajes', nombre: 'Mensajes', icono: 'mensajes', colecciones: ['mensajes'] },
  {
    clave: 'archivos',
    nombre: 'Archivos',
    icono: 'archivos',
    grupo: 'Archivos',
    nuevo: { coleccion: 'medios', nombre: 'Subir imagen' },
  },
  { clave: 'sistema', nombre: 'Sistema', icono: 'sistema', grupo: 'Sistema' },
]

export type Entidad = {
  tipo: 'coleccion' | 'ficha'
  slug: string
  nombre: string
  grupo?: string
  puedeCrear?: boolean
}

/**
 * Arma el menú con lo que el usuario puede ver. Un área sin nada visible no aparece, y "Nuevo" solo
 * si puede crear en esa colección.
 */
export function armarAreas(entidades: Entidad[], admin = '/admin'): AreaMenu[] {
  const href = (e: Entidad) =>
    `${admin}/${e.tipo === 'coleccion' ? 'collections' : 'globals'}/${e.slug}`
  const sueltas = new Set(AREAS.flatMap((a) => a.colecciones ?? []))
  return AREAS.flatMap((a) => {
    const suyas = entidades.filter((e) =>
      a.colecciones ? a.colecciones.includes(e.slug) : e.grupo === a.grupo && !sueltas.has(e.slug),
    )
    if (!suyas.length) return []
    const paraCrear = a.nuevo && suyas.find((e) => e.slug === a.nuevo?.coleccion && e.puedeCrear)
    return [
      {
        clave: a.clave,
        nombre: a.nombre,
        icono: a.icono,
        items: suyas.map((e) => ({ nombre: e.nombre, href: href(e) })),
        ...(paraCrear && a.nuevo
          ? { nuevo: { nombre: a.nuevo.nombre, href: `${href(paraCrear)}/create` } }
          : {}),
      },
    ]
  })
}

/** El área de la página abierta: la que tiene la colección o ficha de la ruta. En el inicio, ninguna. */
export function areaActual(areas: AreaMenu[], ruta: string) {
  return (
    areas.find((a) => a.items.some((i) => ruta === i.href || ruta.startsWith(`${i.href}/`)))
      ?.clave ?? null
  )
}
