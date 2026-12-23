import type { Entrevista, Medio, Noticia, Pelicula } from '@/payload-types'
import { estadoEstreno } from '@/sitio/cinevision/estreno'

// Lo que viaja a los componentes: solo los campos que muestran, sin el documento entero de Payload.

export type Imagen = {
  url: string
  alt: string
  ancho: number
  alto: number
  /** Versiones redimensionadas para srcset, de menor a mayor. */
  tamanos: { url: string; ancho: number }[]
  /** Recorte de 1200×630 en JPEG para la vista previa al compartir (las subidas antes no lo tienen). */
  compartir?: string
}

export function aImagen(m: number | Medio | null | undefined): Imagen | null {
  if (!m || typeof m !== 'object' || !m.url) return null
  const { compartir, ...anchos } = m.sizes ?? {}
  const tamanos = Object.values(anchos)
    .filter((t): t is { url: string; width: number } => Boolean(t?.url && t.width))
    .map((t) => ({ url: t.url, ancho: t.width }))
    .sort((a, b) => a.ancho - b.ancho)
  const imagen: Imagen = {
    url: m.url,
    alt: m.alt ?? '',
    ancho: m.width ?? 0,
    alto: m.height ?? 0,
    tamanos,
  }
  if (compartir?.url) imagen.compartir = compartir.url
  return imagen
}

export type TarjetaNota = {
  id: number
  titulo: string
  bajada: string
  href: string
  seccion: { nombre: string; slug: string } | null
  fecha: string | null
  foto: Imagen | null
}

export function aTarjetaNota(n: Noticia): TarjetaNota {
  const seccion =
    typeof n.seccion === 'object' ? { nombre: n.seccion.nombre, slug: n.seccion.slug } : null
  return {
    id: n.id,
    titulo: n.titulo,
    bajada: n.bajada,
    href: seccion ? `/noticias/${seccion.slug}/${n.slug}` : '/noticias',
    seccion,
    fecha: n.fechaPublicacion ?? null,
    foto: aImagen(n.foto),
  }
}

/**
 * Tarjeta de una nota en el archivo de una sección: si la sección es una de sus otras, la tarjeta dice esa
 * (una nota policial que también es local, en Locales dice «Locales»). El enlace sigue siendo el de la principal.
 */
export function comoEnSeccion(n: Noticia, seccion: string): TarjetaNota {
  const tarjeta = aTarjetaNota(n)
  if (tarjeta.seccion?.slug === seccion) return tarjeta
  const otra = n.otrasSecciones?.find((s) => typeof s === 'object' && s.slug === seccion)
  return otra && typeof otra === 'object'
    ? { ...tarjeta, seccion: { nombre: otra.nombre, slug: otra.slug } }
    : tarjeta
}

export type TarjetaPelicula = {
  id: number
  titulo: string
  slug: string
  genero: string
  duracion: number
  calificacion: Pelicula['calificacion']
  sinopsis: string
  esEstreno: boolean
  /** La palabra de la etiqueta en su primera semana (Estreno o Reestreno), o null si no lleva. */
  etiquetaEstreno: 'Estreno' | 'Reestreno' | null
  afiche: Imagen | null
}

export function aTarjetaPelicula(p: Pelicula): TarjetaPelicula {
  return {
    id: p.id,
    titulo: p.titulo,
    slug: p.slug,
    genero: p.genero,
    duracion: p.duracion,
    calificacion: p.calificacion,
    sinopsis: p.sinopsis,
    // La etiqueta va sola la primera semana desde el estreno (src/sitio/cinevision/estreno.ts), con la
    // palabra elegida en el panel
    ...(() => {
      const etiquetaEstreno =
        estadoEstreno(p.fechaEstreno) !== 'estreno' || p.etiquetaEstreno === 'sin'
          ? null
          : p.etiquetaEstreno === 'reestreno'
            ? 'Reestreno'
            : 'Estreno'
      return { esEstreno: etiquetaEstreno !== null, etiquetaEstreno } as const
    })(),
    afiche: aImagen(p.afiche),
  }
}

export type TarjetaEntrevista = {
  id: number
  slug: string
  entrevistado: string
  tema: string
  resumen: string
  fecha: string
  /** Cuándo se publicó por primera vez: da la hora del archivo. Null en las que no la tienen. */
  publicadaEn: string | null
  /** Segundos, o null si el panel todavía no la calculó. */
  duracion: number | null
  /**
   * Logo y foto del programa. La destacada y la página de la entrevista traen los dos (el reproductor de
   * web los muestra); los listados, solo la foto, que va en el cuadro del play.
   */
  programa: { nombre: string; slug: string; logo: Imagen | null; foto: Imagen | null } | null
  /** La foto propia de la entrevista: la que se comparte. En pantalla va la del programa (ver fotoEnPantalla). */
  foto: Imagen | null
  /** Ruta pública del audio, o null si la entrevista no tiene. */
  audio: string | null
}

/** La imagen del cuadro del play: la foto del programa (13/12/2026); si el programa no tiene, la de la entrevista. */
export const fotoEnPantalla = (e: TarjetaEntrevista) => e.programa?.foto ?? e.foto

export function aTarjetaEntrevista(e: Entrevista): TarjetaEntrevista {
  return {
    id: e.id,
    slug: e.slug,
    entrevistado: e.entrevistado,
    tema: e.tema,
    resumen: e.resumen ?? '',
    fecha: e.fecha,
    publicadaEn: e.publicadaEn ?? null,
    duracion: e.duracion ?? null,
    programa:
      typeof e.programa === 'object' && e.programa
        ? {
            nombre: e.programa.nombre,
            slug: e.programa.slug,
            logo: aImagen(e.programa.logo),
            foto: aImagen(e.programa.foto),
          }
        : null,
    foto: aImagen(e.foto),
    audio: e.audio ? `/api/entrevistas/${encodeURIComponent(e.slug)}/audio` : null,
  }
}
