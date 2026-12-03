// Menú principal y pie (design/LEEME.md, sección 5) con las rutas del sitio (docs/02-trd.md y la página
// de arquitectura). Los links que el diseño dejaba apuntando a anclas del Inicio van a las páginas reales.

export type Enlace = {
  etiqueta: string
  href: string
  /** Solo en el celular: En vivo es el reproductor a pantalla completa, que en web no existe (3/12/2026). */
  soloCelular?: boolean
}
export type GrupoMenu = {
  clave: 'radio' | 'noticias' | 'cinevision' | 'institucional'
  etiqueta: string
  /** Página a la que lleva el clic en el nombre del grupo */
  href: string
  enlaces: Enlace[]
}

export type SeccionMenu = { nombre: string; slug: string }

export function menuPrincipal(secciones: SeccionMenu[]): GrupoMenu[] {
  return [
    {
      clave: 'radio',
      etiqueta: 'Radio',
      href: '/radio/programacion',
      enlaces: [
        { etiqueta: 'En vivo', href: '/radio/en-vivo', soloCelular: true },
        { etiqueta: 'Programación', href: '/radio/programacion' },
        { etiqueta: 'Entrevistas', href: '/radio/entrevistas' },
      ],
    },
    {
      clave: 'noticias',
      etiqueta: 'Noticias',
      href: '/noticias',
      enlaces: [
        { etiqueta: 'Últimas noticias', href: '/noticias' },
        ...secciones.map((s) => ({ etiqueta: s.nombre, href: `/noticias/${s.slug}` })),
      ],
    },
    {
      clave: 'cinevision',
      etiqueta: 'Cinevisión',
      href: '/cinevision',
      enlaces: [
        { etiqueta: 'Cartelera', href: '/cinevision#cartelera' },
        { etiqueta: 'Estrenos', href: '/cinevision#estrenos' },
        { etiqueta: 'Cómo llegar', href: '/cinevision#como-llegar' },
      ],
    },
    {
      clave: 'institucional',
      etiqueta: 'Institucional',
      href: '/institucional',
      enlaces: [
        { etiqueta: 'Quiénes somos', href: '/institucional/nosotros' },
        { etiqueta: 'Equipo', href: '/institucional/equipo' },
        { etiqueta: 'Ser parte', href: '/institucional/sumarse' },
        { etiqueta: 'Enviá tu música', href: '/institucional/musica' },
        { etiqueta: 'Publicidad', href: '/institucional/publicidad' },
        { etiqueta: 'Contacto', href: '/institucional/contacto' },
      ],
    },
  ]
}

/**
 * Menú de web (3/12/2026): cinco links directos, sin desplegables. Programación y Entrevistas salen de
 * Radio, y cada página muestra sus propias opciones (las secciones de Noticias, las anclas de Cinevisión y
 * las páginas de Institucional). En web no hay página En vivo: el play está en el encabezado y en el Inicio.
 */
export const MENU_WEB: Enlace[] = [
  { etiqueta: 'Programación', href: '/radio/programacion' },
  { etiqueta: 'Entrevistas', href: '/radio/entrevistas' },
  { etiqueta: 'Noticias', href: '/noticias' },
  { etiqueta: 'Cinevisión', href: '/cinevision' },
  { etiqueta: 'Institucional', href: '/institucional' },
]

/** El link del menú de web que va subrayado: el de la página o cualquiera de las de adentro. */
export const enlaceWebActual = (ruta: string) =>
  MENU_WEB.find((e) => ruta === e.href || ruta.startsWith(`${e.href}/`))?.href ?? null

/**
 * Menú del celular (27/11/2026): estos van directo a su página, sin desplegar. Después va Institucional,
 * el único grupo que se abre con "+". "En vivo" no hace falta: el play está en el encabezado.
 */
export const DIRECTOS_CELULAR: Enlace[] = [
  { etiqueta: 'Noticias', href: '/noticias' },
  { etiqueta: 'Programación', href: '/radio/programacion' },
  { etiqueta: 'Entrevistas', href: '/radio/entrevistas' },
  { etiqueta: 'Cinevisión', href: '/cinevision' },
]

/** El grupo del menú que va subrayado: sale del primer tramo de la URL. */
export function grupoActual(ruta: string): GrupoMenu['clave'] | null {
  const tramo = ruta.split('/')[1]
  if (tramo === 'radio' || tramo === 'noticias' || tramo === 'cinevision' || tramo === 'institucional')
    return tramo
  return null
}

export const LEGALES: Enlace[] = [
  { etiqueta: 'Aviso legal', href: '/legal/aviso-legal' },
  { etiqueta: 'Privacidad', href: '/legal/privacidad' },
  { etiqueta: 'Cookies', href: '/legal/cookies' },
  { etiqueta: 'Condiciones de uso', href: '/legal/condiciones-de-uso' },
]

export const LABS_FRAY_BENTOS = 'https://fraybentos.uy'

/** "099 318 578" → "099318578", para links tel: */
export const telefonoParaLink = (telefono: string) => telefono.replace(/[^\d+]/g, '')

/** "099 318 578" → "https://wa.me/59899318578": wa.me pide el número internacional sin el 0 inicial. */
export function linkWhatsapp(numero: string) {
  let digitos = numero.replace(/\D/g, '')
  if (!digitos.startsWith('598')) digitos = `598${digitos.replace(/^0/, '')}`
  return `https://wa.me/${digitos}`
}
