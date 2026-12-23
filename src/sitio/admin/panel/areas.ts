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

export type ItemMenu = {
  nombre: string
  href: string
  /** Etiqueta chica al lado del nombre en la ventana del área, como "3 para revisar" */
  nota?: string
  /** Lo que todavía no está: en vez de llevar a una pantalla, avisa cuándo llega */
  pronto?: string
}

export type AreaMenu = {
  clave: string
  nombre: string
  icono: ClaveIcono
  /** Para marcar el área en la que se está: las rutas de sus colecciones y fichas */
  items: ItemMenu[]
  nuevo?: ItemMenu
  /** Línea gris debajo del nombre en la ventana del área */
  bajada?: string
}

type DefArea = {
  clave: string
  nombre: string
  icono: ClaveIcono
  /** El grupo de Payload (`admin.group`) o, para un área de una sola colección, su slug */
  grupo?: string
  colecciones?: string[]
  /** `ruta` va después de la colección: `/create` si no se indica */
  nuevo?: { coleccion: string; nombre: string; ruta?: string }
  /** Pantallas propias de una colección que van en la ventana del área, después de su lista */
  extras?: ({ coleccion: string; nombre: string } & ({ ruta: string } | { pronto: string }))[]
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
    nuevo: { coleccion: 'funciones', nombre: 'Programar funciones', ruta: '/programar' },
    // Programar funciones no va en el menú (22/12/2026): ya está como botón en Funciones y en cada película
    extras: [
      {
        coleccion: 'funciones',
        nombre: 'Boletería',
        pronto:
          'Llega con el módulo de boletería: la venta en la boletería y el control en la puerta, dentro de este panel.',
      },
    ],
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

/** Qué guarda cada lista de Archivos, para no confundirlas */
const NOTAS_FIJAS: Record<string, string> = { medios: 'fotos', archivos: 'audios y documentos' }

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
        items: suyas.flatMap((e) => [
          {
            // Mensajes es una sola lista: en su ventana va como en el boceto
            nombre: a.clave === 'mensajes' && suyas.length === 1 ? 'Todos los mensajes' : e.nombre,
            href: href(e),
            ...(NOTAS_FIJAS[e.slug] ? { nota: NOTAS_FIJAS[e.slug] } : {}),
          },
          // Las pantallas propias solo si puede crear; lo que llega pronto, a quien ve la colección
          ...(a.extras ?? []).flatMap((x) => {
            if (x.coleccion !== e.slug) return []
            if ('pronto' in x) {
              return [{ nombre: x.nombre, href: `#${x.nombre}`, nota: 'Pronto', pronto: x.pronto }]
            }
            return e.puedeCrear ? [{ nombre: x.nombre, href: `${href(e)}${x.ruta}` }] : []
          }),
        ]),
        ...(paraCrear && a.nuevo
          ? {
              nuevo: {
                nombre: a.nuevo.nombre,
                href: `${href(paraCrear)}${a.nuevo.ruta ?? '/create'}`,
              },
            }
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

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

/** Suma a la ventana de cada área lo que espera ahí: la bajada y la nota del ítem que lo tiene. */
export function conPendientes(
  areas: AreaMenu[],
  conteos: Partial<Record<string, number>>,
  admin = '/admin',
): AreaMenu[] {
  const notas: Record<string, string> = {}
  const bajadas: Record<string, string> = { mensajes: 'De los formularios del sitio' }
  const notas_ = conteos.noticias ?? 0
  if (notas_) {
    bajadas.noticias = plural(notas_, 'nota espera revisión', 'notas esperan revisión')
    notas[`${admin}/collections/noticias`] = `${notas_} para revisar`
  }
  const anuncios = conteos.publi ?? 0
  if (anuncios) {
    bajadas.publi = plural(anuncios, 'anuncio vence esta semana', 'anuncios vencen esta semana')
    notas[`${admin}/collections/anuncios`] = `${anuncios} por vencer`
  }
  return areas.map((a) => ({
    ...a,
    ...(bajadas[a.clave] ? { bajada: bajadas[a.clave] } : {}),
    items: a.items.map((i) => (notas[i.href] ? { ...i, nota: notas[i.href] } : i)),
  }))
}

/** Una parte de las migas de arriba del título: con `href` se puede tocar para ir ahí */
export type Miga = { nombre: string; href?: string }

/**
 * Las migas de cada pantalla, sin la pantalla misma: "Inicio › Noticias" en una nota, más el nombre de la
 * pantalla en `actual` cuando se sabe acá (las listas). En un documento, lo último es su título, que pone
 * la pantalla. El área solo aparece cuando tiene más de una lista ("Inicio › Noticias › Secciones").
 */
export type Ubicacion = { migas: Miga[]; actual?: string }

export function ubicar(areas: AreaMenu[], ruta: string, admin = '/admin'): Ubicacion | null {
  const limpia = ruta.replace(/\/+$/, '')
  const inicio: Miga = { nombre: 'Inicio', href: admin }
  if (limpia === `${admin}/account`) return { migas: [inicio], actual: 'Tu cuenta' }
  if (limpia === `${admin}/avisos`) return { migas: [inicio], actual: 'Todos los avisos' }
  for (const a of areas) {
    for (const i of a.items) {
      const area: Miga[] = a.items.length > 1 && i.nombre !== a.nombre ? [{ nombre: a.nombre }] : []
      if (limpia === i.href) return { migas: [inicio, ...area], actual: i.nombre }
      if (limpia.startsWith(`${i.href}/`)) return { migas: [inicio, ...area, { nombre: i.nombre, href: i.href }] }
    }
  }
  return null
}
