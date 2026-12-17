import { randomBytes } from 'node:crypto'
import type { Payload } from 'payload'

import type { Institucional } from '@/payload-types'
import { hoyEnMontevideo } from '@/sitio/lib/fecha'

// Quiénes somos, versión corta (17/12/2026): el texto y la línea de tiempo del documento «Quiénes somos» que se
// armó con Maximiliano. Lo usan `pnpm seed`, en una base sin cargar, y cargar-quienes-somos.ts, en la demo.

type Texto = NonNullable<Institucional['quienesSomos']>
type Nodo = Texto['root']['children'][number]

const NEGRITA = 1
const letra = (text: string, format = 0) => ({
  type: 'text',
  text,
  format,
  style: '',
  mode: 'normal',
  detail: 0,
  version: 1,
})
const comun = { format: '', indent: 0, version: 1, direction: null }

const subtitulo = (text: string): Nodo => ({
  ...comun,
  type: 'heading',
  tag: 'h2',
  children: [letra(text)],
})
const parrafo = (text: string): Nodo => ({ ...comun, type: 'paragraph', children: [letra(text)] })
const cita = (text: string): Nodo => ({ ...comun, type: 'quote', children: [letra(text)] })
/** Una lista con viñetas; cada punto empieza con unas palabras en negrita */
const lista = (puntos: [string, string][]): Nodo => ({
  ...comun,
  type: 'list',
  listType: 'bullet',
  start: 1,
  tag: 'ul',
  children: puntos.map(([destacado, resto], i) => ({
    ...comun,
    type: 'listitem',
    value: i + 1,
    children: [letra(destacado, NEGRITA), letra(resto)],
  })),
})
/** El lugar de la línea de tiempo dentro del texto */
const lineaDeTiempo = (): Nodo => ({
  type: 'block',
  version: 2,
  format: '',
  fields: { id: randomBytes(12).toString('hex'), blockName: '', blockType: 'lineaDeTiempo' },
})

export const textoQuienesSomos = (): Texto => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: null,
    children: [
      subtitulo('Una voz propia. Una historia compartida.'),
      parrafo(
        'Hay radios que transmiten música, radios que informan, radios que entretienen y radios que, con el paso del tiempo, terminan formando parte de la identidad de una comunidad.',
      ),
      cita('Visión FM 96.5 es una de esas voces.'),
      parrafo(
        'Nació en Fray Bentos en 2005 y hoy reúne la radio, una redacción de noticias locales y Cinevisión, el cine de la ciudad.',
      ),
      parrafo(
        'Para nosotros, la radio no se limita a contar lo que sucede. También abre conversaciones, acerca realidades y da lugar a voces que merecen ser escuchadas. Porque comunicar es, ante todo, generar vínculos.',
      ),

      subtitulo('Una historia construida a través del tiempo'),
      parrafo(
        'En 2005, Idilia Rodríguez Stella, junto a Walter Sburlati, dio vida a la primera Visión FM, una radio unida a la música, a la información y a lo que pasa en Fray Bentos. Con los años fue cambiando, sumó programas y amplió sus horizontes.',
      ),
      parrafo(
        'En 2022, Antonella Sburlati y su hermano Germán abrieron una nueva etapa al adquirir la radio, y en mayo de 2023 Antonella tomó la dirección general. Ese mismo año regresó Idilia. En sus palabras, volvió «a mi casa, mi primer amor radial».',
      ),
      parrafo(
        'La historia de Visión FM no es solamente la historia de una radio. Es también la historia de las personas que la imaginaron, la construyeron, la sostuvieron y siguen apostando por ella.',
      ),
      parrafo(
        'Una historia que no se detiene, porque cada generación aporta algo nuevo y conserva lo esencial. Las ganas de seguir haciendo radio.',
      ),
      lineaDeTiempo(),

      subtitulo('Una radio con identidad propia'),
      parrafo('Somos una radio musical, popular y cultural, y la única radio feminista del país.'),
      lista([
        [
          'Popular y musical.',
          ' Cerca de la gente y de sus historias, con una música que es mucho más que entretenimiento.',
        ],
        ['Feminista y plural.', ' Una comunicación más igualitaria, diversa y representativa.'],
        ['Cultural.', ' Espacios para descubrir, compartir y promover el arte y el conocimiento.'],
        ['Periodística.', ' Una información que invita a comprender la realidad.'],
      ]),
      parrafo(
        'Fray Bentos es mucho más que el lugar desde donde transmitimos. Es la ciudad que nos vio crecer y parte de lo que somos. Desde acá acompañamos el día a día de nuestra comunidad.',
      ),
      parrafo(
        'Una radio no se construye solo desde sus estudios. También se construye con quienes escuchan, participan, opinan y nos acompañan. Porque nuestra historia también es la de quienes han estado del otro lado durante todos estos años.',
      ),
      parrafo('Y nuestras puertas siguen abiertas a nuevas voces.'),
      parrafo('Visión FM 96.5 · Fray Bentos, Uruguay'),
    ],
  },
})

/** La línea de tiempo. El último hito lleva el año en que se carga, así el sitio lo muestra como «Hoy». */
export const hitosQuienesSomos = (hoy = new Date()) => [
  {
    anio: 2000,
    titulo: 'La 96.5 en Fray Bentos',
    texto: 'Se autoriza la frecuencia 96.5 en la ciudad.',
  },
  {
    anio: 2005,
    titulo: 'Nace Visión FM',
    texto: 'Idilia Rodríguez Stella y Walter Sburlati ponen en marcha la primera Visión.',
  },
  {
    anio: 2007,
    titulo: 'La torre y la mudanza',
    texto: 'Un temporal derriba la torre de transmisión y la radio se muda a 18 de Julio y Brasil.',
  },
  {
    anio: 2022,
    titulo: 'Una nueva etapa',
    texto: 'Antonella y Germán Sburlati adquieren la radio.',
  },
  {
    anio: 2023,
    titulo: 'Nueva dirección y un regreso',
    texto: 'Antonella asume la dirección general e Idilia vuelve a casa.',
  },
  {
    anio: Number(hoyEnMontevideo(hoy).slice(0, 4)),
    titulo: 'Mucho más que una frecuencia',
    texto: 'Radio, periodismo, cultura y cine, en el 96.5 y en internet.',
  },
]

/**
 * Pone el texto y la línea de tiempo de Quiénes somos en Institucional, en lugar de los que haya. Ser parte,
 * Tu música, Publicidad y el kit comercial no se tocan.
 */
export async function cargarQuienesSomos(payload: Payload, hoy = new Date()) {
  await payload.updateGlobal({
    slug: 'institucional',
    data: { quienesSomos: textoQuienesSomos(), hitos: hitosQuienesSomos(hoy) },
  })
}
