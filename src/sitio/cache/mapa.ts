import type { MapaDeCache } from '@/base/cache'

/** Lo que cambia cuando se publica, edita o borra una nota, o cambia una sección. */
const SITEMAPS_DE_NOTAS = [
  '/rss.xml',
  '/llms.txt',
  '/sitemap.xml',
  '/sitemaps/general.xml',
  '/sitemaps/noticias.xml',
  '/sitemaps/google-news.xml',
]

/**
 * Qué etiquetas y URL refresca cada cambio (docs/02-trd.md, sección 5, y el mapa del sitio en docs/03-flujos.md).
 * Inicio muestra noticias, entrevistas, grilla, cartelera y anuncios, así que casi todo lo refresca.
 */
export const mapaDeCache: MapaDeCache = {
  colecciones: {
    noticias: async (doc, buscarSlug) => {
      const seccion = await buscarSlug('secciones', doc.seccion)
      const rutas = ['/', '/noticias', ...SITEMAPS_DE_NOTAS]
      if (seccion) rutas.push(`/noticias/${seccion}`, `/noticias/${seccion}/${doc.slug}`)
      const etiquetas = ['noticias', `nota:${doc.id}`]
      if (seccion) etiquetas.push(`seccion:${seccion}`)
      return { etiquetas, rutas }
    },
    secciones: (doc) => ({
      etiquetas: ['noticias', `seccion:${doc.slug}`],
      rutas: ['/', '/noticias', `/noticias/${doc.slug}`, ...SITEMAPS_DE_NOTAS],
    }),
    entrevistas: () => ({
      etiquetas: ['entrevistas'],
      rutas: ['/', '/radio/entrevistas', '/sitemap.xml', '/sitemaps/entrevistas.xml'],
    }),
    // Equipo muestra en cada ficha los programas que conduce esa persona
    programas: () => ({
      etiquetas: ['grilla', 'programas', 'institucional'],
      rutas: [
        '/',
        '/radio/en-vivo',
        '/radio/programacion',
        '/api/grilla',
        '/llms.txt',
        '/institucional/equipo',
      ],
    }),
    excepcionesGrilla: () => ({
      etiquetas: ['grilla'],
      rutas: ['/', '/radio/en-vivo', '/radio/programacion', '/api/grilla'],
    }),
    equipo: () => ({
      etiquetas: ['programas', 'institucional'],
      rutas: ['/radio/programacion', '/institucional/equipo'],
    }),
    peliculas: (doc) => ({
      etiquetas: ['cartelera', `pelicula:${doc.id}`],
      rutas: [
        '/',
        '/cinevision',
        `/cinevision/${doc.slug}`,
        '/sitemap.xml',
        '/sitemaps/peliculas.xml',
        '/llms.txt',
      ],
    }),
    funciones: async (doc, buscarSlug) => {
      const pelicula = await buscarSlug('peliculas', doc.pelicula)
      const idPelicula =
        doc.pelicula && typeof doc.pelicula === 'object'
          ? (doc.pelicula as { id: unknown }).id
          : doc.pelicula
      return {
        etiquetas: ['cartelera', `pelicula:${idPelicula}`],
        rutas: ['/', '/cinevision', '/llms.txt', ...(pelicula ? [`/cinevision/${pelicula}`] : [])],
      }
    },
    // Los precios del módulo de entradas salen en la página de Cinevisión y en la de cada película
    tiposEntrada: () => ({ etiquetas: ['cinevision'], rutas: ['/cinevision'] }),
    anuncios: () => ({ etiquetas: ['anuncios'], rutas: ['/api/anuncios'] }),
    paginas: (doc) => ({
      etiquetas: ['paginas', `pagina:${doc.slug}`],
      rutas: [`/legal/${doc.slug}`, '/sitemaps/general.xml'],
    }),
    redirecciones: (doc) => ({
      etiquetas: ['redirecciones'],
      rutas: doc.desde ? [String(doc.desde)] : [],
    }),
  },
  fichas: {
    // Teléfono, stream y redes salen en el encabezado y el pie de todas las páginas
    ajustes: { etiquetas: ['ajustes'], rutas: [], todo: true },
    portada: { etiquetas: ['portada'], rutas: ['/', '/noticias'] },
    cinevision: { etiquetas: ['cinevision'], rutas: ['/cinevision'] },
    'portada-cinevision': { etiquetas: ['portada'], rutas: ['/'] },
    institucional: {
      etiquetas: ['institucional'],
      rutas: [
        '/institucional/nosotros',
        '/institucional/sumarse',
        '/institucional/musica',
        '/institucional/publicidad',
        '/institucional/contacto',
      ],
    },
  },
}
