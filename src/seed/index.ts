import { randomBytes } from 'node:crypto'
import type { CollectionSlug, Payload, Where } from 'payload'

import { slugify } from '@/base/lib/slug'
import type { Noticia } from '@/payload-types'
import { diaEnMontevideo, mediodiaUTC, sumarDias } from '@/sitio/publicidad/fechas'
import {
  AJUSTES,
  ANUNCIANTES,
  ENTREVISTAS,
  HORARIOS_FUNCIONES,
  NOTICIAS,
  PELICULAS,
  PROGRAMAS,
  SECCIONES,
} from './datos'
import { fotoRealDePrograma } from './fotos-programas'
import { EQUIPO } from './equipo'
import { COLORES, imagenDeEjemplo, silencioMp3 } from './imagenes'
import { cargarQuienesSomos } from './quienes-somos'

/** Lexical: un párrafo por texto. */
const LEGALES_EJEMPLO = [
  { titulo: 'Aviso legal', slug: 'aviso-legal' },
  { titulo: 'Política de privacidad', slug: 'privacidad' },
  { titulo: 'Política de cookies', slug: 'cookies' },
  { titulo: 'Condiciones de uso', slug: 'condiciones-de-uso' },
]

export function parrafos(textos: string[]): Noticia['cuerpo'] {
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: null,
      children: textos.map((text) => ({
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: null,
        children: [
          { type: 'text', text, format: 0, style: '', mode: 'normal', detail: 0, version: 1 },
        ],
      })),
    },
  }
}

type NodoLexical = Noticia['cuerpo']['root']['children'][number]
const idDeBloque = () => randomBytes(12).toString('hex')

/** Lexical: una foto en el medio del texto, con su epígrafe. */
export function fotoEnElTexto(foto: number, epigrafe: string): NodoLexical {
  return {
    type: 'upload',
    version: 3,
    format: '',
    id: idDeBloque(),
    fields: { epigrafe },
    relationTo: 'medios',
    value: foto,
  }
}

/** Lexical: una galería en el medio del texto. */
export function galeriaEnElTexto(fotos: { foto: number; epigrafe: string }[]): NodoLexical {
  return {
    type: 'block',
    version: 2,
    format: '',
    fields: {
      id: idDeBloque(),
      blockName: '',
      blockType: 'galeria',
      fotos: fotos.map((f) => ({ id: idDeBloque(), ...f })),
    },
  }
}

/** Hora de Montevideo (UTC-3) de un día, en ISO. */
const enMontevideo = (dia: string, hora: string) =>
  new Date(`${dia}T${hora}:00.000-03:00`).toISOString()

/**
 * Carga datos de ejemplo. Es idempotente: lo que ya existe (por nombre, título o slug) no se toca,
 * así que correrlo dos veces no duplica nada ni pisa lo que se haya editado a mano.
 * No crea usuarios: la primera cuenta del panel es la del Owner y la crea el cliente.
 */
export async function sembrar(payload: Payload, hoy = new Date()) {
  const cuenta = { creados: 0, existentes: 0 }
  const dia = diaEnMontevideo(hoy)

  async function buscarOCrear<T>(
    collection: CollectionSlug,
    where: Where,
    crear: () => Promise<T>,
  ): Promise<T> {
    const { docs } = await payload.find({ collection, where, limit: 1, depth: 0, draft: true })
    if (docs[0]) {
      cuenta.existentes++
      return docs[0] as T
    }
    cuenta.creados++
    return crear()
  }

  const imagen = (alt: string, ancho: number, alto: number, titulo: string, color: string) =>
    buscarOCrear<{ id: number }>('medios', { alt: { equals: alt } }, async () => {
      const data = await imagenDeEjemplo(ancho, alto, titulo, color)
      return payload.create({
        collection: 'medios',
        data: { alt, credito: 'Imagen de ejemplo' },
        file: { data, mimetype: 'image/jpeg', name: `${slugify(alt)}.jpg`, size: data.length },
      })
    })

  // Secciones
  const secciones = new Map<string, number>()
  for (const [i, s] of SECCIONES.entries()) {
    const doc = await buscarOCrear<{ id: number }>(
      'secciones',
      { slug: { equals: slugify(s.nombre) } },
      () => payload.create({ collection: 'secciones', data: { ...s, slug: '', orden: i + 1 } }),
    )
    secciones.set(s.nombre, doc.id)
  }

  // Equipo y programas
  const equipo = new Map<string, number>()
  // El equipo real, sin fotos: el sitio viejo no las tiene y la ficha muestra las iniciales
  for (const [i, p] of EQUIPO.entries()) {
    const doc = await buscarOCrear<{ id: number }>('equipo', { nombre: { equals: p.nombre } }, () =>
      payload.create({ collection: 'equipo', data: { ...p, orden: i + 1 } }),
    )
    equipo.set(p.nombre, doc.id)
  }

  const programas = new Map<string, number>()
  for (const [i, p] of PROGRAMAS.entries()) {
    // Si ya hay programas cargados a mano en ese horario, la grilla no admite el de ejemplo
    const doc = await buscarOCrear<{ id: number }>(
      'programas',
      { nombre: { equals: p.nombre } },
      async () =>
        payload.create({
          collection: 'programas',
          data: {
            nombre: p.nombre,
            slug: '',
            descripcion: p.descripcion,
            conductores: (p.conductores ?? []).map((n) => equipo.get(n)!).filter(Boolean),
            horarios: p.horarios,
            foto:
              (await fotoRealDePrograma(payload, p.nombre)) ??
              (
                await imagen(
                  `Programa ${p.nombre}`,
                  1280,
                  720,
                  p.nombre,
                  COLORES[i % COLORES.length],
                )
              ).id,
          },
        }),
    ).catch((err: Error) => {
      cuenta.creados--
      payload.logger.warn(`Programa de ejemplo "${p.nombre}" salteado: ${err.message}`)
      return null
    })
    if (doc) programas.set(p.nombre, doc.id)
  }

  // Un partido el próximo sábado reemplaza la grilla de 15 a 17
  const diaSemana = new Date(`${dia}T12:00:00Z`).getUTCDay()
  const sabado = sumarDias(dia, (6 - diaSemana + 7) % 7 || 7)
  await buscarOCrear('excepcionesGrilla', { fecha: { equals: mediodiaUTC(sabado) } }, () =>
    payload.create({
      collection: 'excepcionesGrilla',
      data: {
        fecha: mediodiaUTC(sabado),
        inicio: '15:00',
        fin: '17:00',
        titulo: 'Fútbol: Laureles vs. Anglo',
        conduccion: 'Diego Olivera',
      },
    }),
  )

  // La primera nota trae una foto en el medio del texto y una galería, para verlas en el sitio
  const conFotos = async (titulo: string, textos: string[]) => {
    const foto = async (k: number, color: string) =>
      (await imagen(`${titulo} (foto ${k})`, 1600, 900, `Foto ${k}`, color)).id
    const cuerpo = parrafos(textos)
    const [primero, ...resto] = cuerpo.root.children
    cuerpo.root.children = [
      primero,
      fotoEnElTexto(await foto(1, COLORES[1]), 'Las columnas nuevas, en el tramo del muelle.'),
      ...resto,
      galeriaEnElTexto([
        { foto: await foto(2, COLORES[2]), epigrafe: 'El acceso al Barrio Anglo, de noche.' },
        { foto: await foto(3, COLORES[3]), epigrafe: 'La costanera con las luminarias nuevas.' },
        { foto: await foto(4, COLORES[4]), epigrafe: 'Los trabajos de la primera etapa.' },
      ]),
    ]
    return cuerpo
  }

  // Noticias publicadas
  const notas: { id: number }[] = []
  for (const [i, n] of NOTICIAS.entries()) {
    const seccion = secciones.get(n.seccion)!
    const doc = await buscarOCrear<{ id: number }>(
      'noticias',
      { and: [{ slug: { equals: slugify(n.titulo) } }, { seccion: { equals: seccion } }] },
      async () =>
        payload.create({
          collection: 'noticias',
          data: {
            titulo: n.titulo,
            slug: '',
            bajada: n.bajada,
            cuerpo: i === 0 ? await conFotos(n.titulo, n.parrafos) : parrafos(n.parrafos),
            seccion,
            foto: (await imagen(n.titulo, 1600, 900, n.seccion, COLORES[i % COLORES.length])).id,
            epigrafe: 'Imagen de ejemplo.',
            estadoEditorial: 'publicada',
            fechaPublicacion: enMontevideo(sumarDias(dia, -n.diasAtras), '08:30'),
            _status: 'published',
          },
        }),
    )
    notas.push(doc)
  }

  // Una nota en revisión, para ver el flujo editorial en el panel
  await buscarOCrear('noticias', { slug: { equals: 'nota-en-revision-de-ejemplo' } }, async () =>
    payload.create({
      collection: 'noticias',
      draft: true,
      data: {
        titulo: 'Nota en revisión de ejemplo',
        slug: 'nota-en-revision-de-ejemplo',
        bajada:
          'Esta nota está esperando que un editor la apruebe o la devuelva; sirve para probar el flujo editorial.',
        cuerpo: parrafos(['Texto de la nota en revisión.']),
        seccion: secciones.get('Locales')!,
        foto: (await imagen('Nota en revisión', 1600, 900, 'En revisión', '#475569')).id,
        estadoEditorial: 'en-revision',
        _status: 'draft',
      },
    }),
  )

  // Entrevistas, con un audio de silencio
  const audio = await buscarOCrear<{ id: number }>(
    'archivos',
    { filename: { equals: 'entrevista-de-ejemplo.mp3' } },
    () => {
      const data = silencioMp3()
      return payload.create({
        collection: 'archivos',
        data: {},
        file: {
          data,
          mimetype: 'audio/mpeg',
          name: 'entrevista-de-ejemplo.mp3',
          size: data.length,
        },
      })
    },
  )
  const entrevistas: { id: number }[] = []
  for (const e of ENTREVISTAS) {
    if (!programas.has(e.programa)) continue
    const doc = await buscarOCrear<{ id: number }>(
      'entrevistas',
      { tema: { equals: e.tema } },
      () =>
        payload.create({
          collection: 'entrevistas',
          data: {
            entrevistado: e.entrevistado,
            tema: e.tema,
            slug: '',
            programa: programas.get(e.programa)!,
            fecha: mediodiaUTC(sumarDias(dia, -e.diasAtras)),
            audio: audio.id,
            resumen: `${e.entrevistado} habló sobre ${e.tema.toLowerCase()}.`,
            _status: 'published',
          },
        }),
    )
    entrevistas.push(doc)
  }
  // La primera nota lleva una entrevista, para ver su reproductor arriba del texto
  if (notas[0] && entrevistas[0]) {
    await payload.update({
      collection: 'noticias',
      id: notas[0].id,
      data: { entrevista: entrevistas[0].id },
    })
  }

  // Películas y funciones de esta semana
  const peliculas: { id: number }[] = []
  for (const [i, p] of PELICULAS.entries()) {
    const doc = await buscarOCrear<{ id: number }>(
      'peliculas',
      { slug: { equals: slugify(p.titulo) } },
      async () =>
        payload.create({
          collection: 'peliculas',
          data: {
            titulo: p.titulo,
            slug: '',
            genero: p.genero,
            duracion: p.duracion,
            calificacion: p.calificacion,
            idiomas: p.idiomas,
            formatos: p.formatos,
            sinopsis: p.sinopsis,
            anio: p.anio,
            creditos: { direccion: p.direccion, pais: p.pais },
            afiche: (
              await imagen(
                `Afiche de ${p.titulo}`,
                600,
                900,
                p.titulo,
                COLORES[(i + 2) % COLORES.length],
              )
            ).id,
            fechaEstreno: mediodiaUTC(sumarDias(dia, p.estreno)),
            // Las de ejemplo son estrenos; una película nueva viene en Sin etiqueta (22/12/2026)
            etiquetaEstreno: 'estreno',
            _status: 'published',
          },
        }),
    )
    if (p.estreno <= 0) {
      for (let d = 0; d < 7; d++) {
        const hora = HORARIOS_FUNCIONES[(i + d) % HORARIOS_FUNCIONES.length]
        const fechaHora = enMontevideo(sumarDias(dia, d), hora)
        await buscarOCrear(
          'funciones',
          { and: [{ pelicula: { equals: doc.id } }, { fechaHora: { equals: fechaHora } }] },
          () =>
            payload.create({
              collection: 'funciones',
              data: {
                pelicula: doc.id,
                fechaHora,
                idioma: p.idiomas[d % p.idiomas.length],
                formato: p.formatos[d % p.formatos.length],
              },
            }),
        )
      }
    }
    peliculas.push(doc)
  }

  // Anuncios: uno vence en 7 días (dispara el aviso) y hay métricas del mes pasado (reporte)
  for (const [i, a] of ANUNCIANTES.entries()) {
    const anuncio = await buscarOCrear<{ id: number }>(
      'anuncios',
      { nombre: { equals: `${a.anunciante} · banner` } },
      async () =>
        payload.create({
          collection: 'anuncios',
          data: {
            nombre: `${a.anunciante} · banner`,
            anunciante: a.anunciante,
            emailReporte: `${slugify(a.anunciante)}@example.com`,
            imagenWeb: (await imagen(`${a.anunciante} 970×90`, 970, 90, a.anunciante, a.color)).id,
            imagenMovil: (await imagen(`${a.anunciante} 320×100`, 320, 100, a.anunciante, a.color))
              .id,
            imagenRectangulo: (
              await imagen(`${a.anunciante} 300×250`, 300, 250, a.anunciante, a.color)
            ).id,
            ubicaciones:
              i === 0 ? ['inicio', 'noticias-nota'] : ['inicio', 'radio-en-vivo', 'cinevision'],
            desde: mediodiaUTC(sumarDias(dia, -60)),
            hasta: mediodiaUTC(sumarDias(dia, i === 0 ? 7 : 90)),
            peso: i === 0 ? 2 : 1,
          },
        }),
    )
    for (let d = 1; d <= 30; d++) {
      const fecha = mediodiaUTC(sumarDias(dia, -d))
      const impresiones = 400 + ((d * 37 + i * 91) % 300)
      await buscarOCrear(
        'anunciosMetricas',
        {
          and: [
            { anuncio: { equals: anuncio.id } },
            { fecha: { equals: fecha } },
            { ubicacion: { equals: 'inicio' } },
          ],
        },
        () =>
          payload.create({
            collection: 'anunciosMetricas',
            data: {
              anuncio: anuncio.id,
              ubicacion: 'inicio',
              fecha,
              impresiones,
              clics: Math.round(impresiones / 120),
            },
          }),
      )
    }
  }

  // Clics por hora de ayer y de hoy hasta ahora, para el gráfico del inicio del panel
  const desdeAyer = new Date(`${sumarDias(dia, -1)}T03:00:00.000Z`).getTime()
  for (let t = desdeAyer, h = 0; t <= hoy.getTime(); t += 3_600_000, h++) {
    const hora = new Date(t).toISOString()
    const local = h % 24
    const curva = Math.round(2 + 6 * Math.sin(((local - 7) / 17) * Math.PI))
    const clics = local < 7 ? 0 : curva + (h < 24 ? 0 : 1)
    await buscarOCrear('anunciosClicsHora', { hora: { equals: hora } }, () =>
      payload.create({ collection: 'anunciosClicsHora', data: { hora, clics } }),
    )
  }

  // Mensajes de los formularios
  for (const m of [
    {
      tipo: 'contacto',
      nombre: 'Ana Rodríguez',
      email: 'ana@example.com',
      mensaje: '¿Pueden pasar el horario del ómnibus a Mercedes?',
    },
    {
      tipo: 'tarifas',
      nombre: 'Comercio de ejemplo',
      email: 'ventas@example.com',
      mensaje: 'Quisiera saber las tarifas para un banner en la web.',
    },
  ] as const) {
    await buscarOCrear('mensajes', { email: { equals: m.email } }, () =>
      payload.create({
        collection: 'mensajes',
        data: {
          ...m,
          estado: 'nuevo',
          consentimiento: { aceptado: true, fecha: hoy.toISOString() },
        },
      }),
    )
  }

  // Textos legales de ejemplo: los reales los aporta la radio (docs/06-revision.md)
  for (const legal of LEGALES_EJEMPLO) {
    await buscarOCrear('paginas', { slug: { equals: legal.slug } }, () =>
      payload.create({
        collection: 'paginas',
        data: {
          ...legal,
          cuerpo: parrafos([
            'Texto de ejemplo. La radio carga el texto definitivo en Institucional › Páginas.',
            'Para consultas sobre este tema, escribinos desde la página de contacto.',
          ]),
          _status: 'published',
        },
      }),
    )
  }

  // Globales: solo si están vacíos
  const ajustes = await payload.findGlobal({ slug: 'ajustes', depth: 0 })
  if (!ajustes.streamUrl) {
    await payload.updateGlobal({ slug: 'ajustes', data: AJUSTES as never })
    cuenta.creados++
  }
  // Quiénes somos va con el texto de la radio y su línea de tiempo, no con uno de ejemplo
  const institucional = await payload.findGlobal({ slug: 'institucional', depth: 0 })
  if (!institucional.hitos?.length) {
    await cargarQuienesSomos(payload, hoy)
    cuenta.creados++
  }
  // Cinevisión: cada parte se completa por separado, así una demo ya cargada suma lo que le falte
  const cinevision = await payload.findGlobal({ slug: 'cinevision', depth: 0 })
  const cine: Record<string, unknown> = {}
  // Las imágenes de ejemplo del carrusel eran de 1440×640: si es todo de ejemplo y quedó con esa
  // medida, se rehace, porque si no el panel no deja guardar Cinevisión
  const webs = (cinevision.carrusel ?? []).map((d) => d.imagenWeb as number)
  const viejas = webs.length
    ? await payload.count({
        collection: 'medios',
        where: {
          id: { in: webs },
          credito: { equals: 'Imagen de ejemplo' },
          width: { not_equals: 2480 },
        },
      })
    : { totalDocs: 0 }
  if (webs.length < 3 || viejas.totalDocs === webs.length) {
    const enCartel = PELICULAS.filter((p) => p.estreno <= 0).slice(0, 2)
    const diapositivas = [
      { titulo: 'Cinevisión', alt: 'Cinevisión, el cine de Fray Bentos', link: '' },
      ...enCartel.map((p) => ({
        titulo: p.titulo,
        alt: `${p.titulo}, en cartelera`,
        link: `/cinevision/${slugify(p.titulo)}`,
      })),
    ]
    cine.carrusel = await Promise.all(
      diapositivas.map(async (d, i) => ({
        imagenWeb: (
          await imagen(
            `Carrusel ${d.titulo} 2480×768`,
            2480,
            768,
            d.titulo,
            COLORES[i % COLORES.length],
          )
        ).id,
        imagenMovil: (
          await imagen(
            `Carrusel ${d.titulo} 390×240`,
            390,
            240,
            d.titulo,
            COLORES[i % COLORES.length],
          )
        ).id,
        alt: d.alt,
        link: d.link,
        orden: i + 1,
      })),
    )
  }
  if (!cinevision.precios?.length) {
    cine.precios = [
      { concepto: 'Entrada general', precio: '$ 300' },
      { concepto: 'Menores de 12 y jubilados', precio: '$ 220' },
      { concepto: '2D los miércoles', precio: '$ 200' },
      { concepto: 'Suplemento 3D', precio: '$ 80' },
    ]
    cine.promociones = [
      { titulo: 'Miércoles a mitad de precio', detalle: 'En todas las funciones 2D.' },
    ]
    cine.comoSeCompran = 'En la boletería de la sala, desde una hora antes de cada función.'
  }
  if (!cinevision.comoLlegar?.mapaImagen) {
    const direccion = cinevision.comoLlegar?.direccion || 'Brasil 3244, Fray Bentos'
    cine.comoLlegar = {
      direccion,
      telefono: cinevision.comoLlegar?.telefono || '4562 0000',
      mapaImagen: (await imagen('Mapa de Cinevisión', 1200, 400, 'Mapa', '#4b5563')).id,
      mapaLink: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}`,
    }
  }
  if (Object.keys(cine).length) {
    await payload.updateGlobal({ slug: 'cinevision', data: cine })
    cuenta.creados++
  }
  const portada = await payload.findGlobal({ slug: 'portada', depth: 0 })
  if (!portada.notaDestacada) {
    await payload.updateGlobal({
      slug: 'portada',
      data: { notaDestacada: notas[0]?.id },
    })
    cuenta.creados++
  }

  return cuenta
}
