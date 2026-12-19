import type { Payload } from 'payload'

import type { Equipo } from '@/payload-types'
import { PROGRAMAS } from './datos'

// El equipo real de Visión (19/12/2026), sacado de «Quiénes somos» del sitio viejo (visionfm.com.uy/quienes-somos),
// en su orden. Las biografías son las de ahí; en primera persona cuando así estaban. Sin fotos: el sitio viejo no
// las tiene, así que la ficha muestra las iniciales hasta que se suban desde el panel (Radio › Equipo).
// Los programas que cada uno conduce van en PROGRAMAS (campo conductores), por nombre.
// Lo usan `pnpm seed`, en una base sin cargar, y cargar-equipo.ts, en la demo y en staging.

type Persona = Pick<Equipo, 'nombre' | 'rol' | 'grupo' | 'bio' | 'frase' | 'frecuencia' | 'dia'>

const columnista = (nombre: string, rol: string, dia?: Persona['dia']): Persona => ({
  nombre,
  rol,
  grupo: 'columnistas',
  frecuencia: dia ? 'semanal' : 'mensual',
  dia,
})

export const EQUIPO: Persona[] = [
  {
    nombre: 'Idilia Rodríguez',
    rol: 'Producción general',
    grupo: 'produccion-general',
    bio: 'Licenciada en Comunicación Social, egresada de la Universidad Católica del Uruguay, feminista, maestra de Reiki y otras técnicas energéticas, profe de inglés y de yoga, empresaria desde gurisa, frontal y charlatana. Por ella pasa todo el contenido ideológico y programático de Visión: crea la grilla de programación y marca el rumbo. Fue la madre de la primera Visión FM, junto con Walter Sburlati, en 2005. El 29 de mayo de 2023 regresó a su casa y se sumó a la conducción de Visión temprana; en junio de ese año se hizo cargo de la producción de cuatro programas y, más tarde, de la producción general.',
    frase: '¡Gracias por estar del otro lado!',
  },
  {
    nombre: 'Antonella Sburlati',
    rol: 'Dirección general',
    grupo: 'direccion',
    bio: 'Autodidacta, trabajadora y honesta, criada en los estudios de canal 3, entre antenas, cables, cámaras y micrófonos. Fue secretaria de la diputada Graciela Cáceres y luego edila y presidenta de la Junta Departamental, y dejó la política para dedicarse de lleno a la radio. Junto con su hermano Germán compró Visión en 2022, y el 27 de mayo de 2023 se hizo cargo de la dirección general. Por ella pasan todas las responsabilidades de la radio: la calidad es su desvelo y todo lo chequea dos veces.',
  },
  {
    nombre: 'Germán Sburlatti',
    rol: 'Dirección comercial y administrativa',
    grupo: 'direccion',
    bio: 'Tengo 34 años. Soy esposo de Mary y padre orgulloso de Piero. Desde muy joven sentí una profunda pasión por las telecomunicaciones, un amor que heredé de mi padre, Walter, siempre vinculado al mundo de la radio. Esa pasión me llevó a formarme en Ingeniería y Administración de Empresas, dos áreas que me dan herramientas para los desafíos de cada día. Hoy reafirmo mi compromiso con la comunicación, con la cercanía y con ese legado.',
    frase: 'La radio es un lugar que tiende puentes, que une personas.',
  },
  {
    nombre: 'Leandro Cavil',
    rol: 'Pastor de la Iglesia Misión Bautista',
    grupo: 'conduccion',
    bio: 'Me presento como pastor Leandro Cavil, de la Iglesia Misión Bautista, con su templo en calle Varela entre Zorrilla y 18 de Julio. Agradecemos la oportunidad de esta emisora amiga para predicar el Evangelio de Jesucristo. Dios bendiga nuestra ciudad y la patria.',
  },
  {
    nombre: 'Luper Orellano',
    rol: 'Conducción',
    grupo: 'conduccion',
    bio: 'Conduce La vida es bella, el magazine de lunes a viernes de 13 a 15, un espacio contratado. Egresada de IPEP e integrante de ALPU.',
  },
  {
    nombre: 'Mariana Ferreyra',
    rol: 'Locutora',
    grupo: 'conduccion',
    bio: 'Soy mamá de Alma. Estudié locución y periodismo, y en 2012 me gradué de licenciada en Psicología. Después me formé en psicoterapia corporal bioenergética. Soy una apasionada de la astrología y me estoy formando en esa área. Hoy soy locutora en Visión FM, al frente de Alta magia.',
  },
  {
    nombre: 'Meylin Cóceres',
    rol: 'Conduce El fuego encendido',
    grupo: 'conduccion',
    bio: 'Soy mamá de Lautaro y de Katara. Me formé como masoterapeuta, soy practicante de Sirio, maestra de Reiki Usui y profesora de yoga. Conduzco El fuego encendido, un programa de meditaciones para acompañar a la gente a descansar mejor.',
  },
  {
    nombre: 'Antonio Albarracín',
    rol: 'Conducción',
    grupo: 'conduccion',
    bio: 'Todos me conocen como «el Viejo». Tengo 82 años y muchas ganas de vivir. Para La hora clásica selecciono lo mejor de la música clásica y de la poesía, para compartir y aprender juntos. Espero que les guste mi trabajo en Visión FM.',
  },
  {
    nombre: 'Roberto «Titi» Medina',
    rol: 'Conducción',
    grupo: 'conduccion',
    bio: 'Músico, guitarrista, organizador de eventos y fotógrafo de bandas del rock nacional. Empezó a conducir hace más de 15 años, y Tarde urbana, «el edén del rock», sigue latiendo en Visión a puro rock y otros géneros.',
  },
  {
    nombre: 'Paolo Piazzoli',
    rol: 'Conducción y producción',
    grupo: 'conduccion',
    bio: 'Conductor y productor de Conectados a la radio, un programa diferente de música tropical, con 12 años en Visión FM. Fundador del grupo Los Piazzollis y papá de Giuliana, Mayra, Gianluca y Vittorio.',
  },
  {
    nombre: 'Matías Miñán',
    rol: 'Conducción',
    grupo: 'conduccion',
    bio: 'Politólogo y comunicador. Desde los 15 años está inmerso en la comunicación social, cultural y popular. En 2020 creó Marica tica, un espacio semanal que explora lo increíble y sorprendente de Fray Bentos y del mundo.',
  },
  { nombre: 'Enrique Machado', rol: 'Conduce La cueva', grupo: 'conduccion' },
  { nombre: 'Nicolás Umpierrez', rol: 'Conducción', grupo: 'conduccion' },
  {
    nombre: 'Marisa Arias Portela',
    rol: 'Operadora y locutora comercial e institucional',
    grupo: 'tecnico',
    bio: 'Comunicadora, locutora y encargada del control central de emisión, con más de 36 años de trayectoria. Nacida en Young y radicada en Fray Bentos. Además de la radio, su pasión es la fotografía.',
    frase: 'Estoy donde quiero estar.',
  },
  {
    nombre: 'Fabián Villalba',
    rol: 'Locutor comercial e institucional',
    grupo: 'tecnico',
    bio: 'Empecé en los medios en 1988 y sigo en Visión FM, con su nueva estructura, en la locución comercial e institucional. Siento una gran alegría de formar parte de este proyecto nuevo, liderado por mujeres visionarias y valientes.',
  },
  {
    nombre: 'Lucía Gezn',
    rol: 'Redes sociales y producción',
    grupo: 'tecnico',
    bio: 'En Visión acompaño el proceso de transformación digital, con una mirada fresca y creativa. Trabajo codo a codo con Idi y Anto. Fue uno de mis primeros desafíos profesionales, y un espacio donde conecto profundamente con mi vocación.',
  },
  {
    ...columnista('Demir Pereyra', 'Periodista corresponsal', 'martes'),
    bio: 'Periodista corresponsal, distinguida por su investigación sobre el trabajo de las mujeres en el ex frigorífico Anglo. Integra la directiva de APU.',
  },
  {
    ...columnista('Ana Nela Portela', 'Análisis político', 'miercoles'),
    bio: 'Periodista, streamer y docente. Directora del semanario La Voz de Young. Aporta su análisis político.',
  },
  { ...columnista('Ana Fumon', 'Columnista en Visión temprana', 'viernes') },
  columnista('Moira Secco', 'Columna de arte y tarot'),
  columnista('Adriana Tiscornia y Laura Cruz', 'Columna de la Biblioteca Pública'),
  columnista('Daniela Calcagno', 'Columna de cine de mujeres'),
  columnista('Carlos Sobrino', 'Columna de historia de Fray Bentos'),
]

/**
 * Cambia el equipo cargado por el real: borra a todos los integrantes, crea los de EQUIPO en su orden y vuelve
 * a poner los conductores de cada programa que ya esté cargado, según PROGRAMAS. No toca nada más.
 */
export async function cargarEquipo(payload: Payload) {
  const { docs: anteriores } = await payload.find({
    collection: 'equipo',
    pagination: false,
    depth: 0,
    select: { nombre: true },
  })
  for (const p of anteriores) await payload.delete({ collection: 'equipo', id: p.id })

  const persona = new Map<string, number>()
  for (const [i, p] of EQUIPO.entries()) {
    const doc = await payload.create({ collection: 'equipo', data: { ...p, orden: i + 1 } })
    persona.set(p.nombre, doc.id)
  }

  const { docs: programas } = await payload.find({
    collection: 'programas',
    pagination: false,
    depth: 0,
    select: { nombre: true },
  })
  let conConductor = 0
  for (const pr of programas) {
    const conductores = (PROGRAMAS.find((x) => x.nombre === pr.nombre)?.conductores ?? []).flatMap(
      (n) => persona.get(n) ?? [],
    )
    await payload.update({ collection: 'programas', id: pr.id, data: { conductores } })
    if (conductores.length) conConductor++
  }
  return { borrados: anteriores.length, creados: persona.size, conConductor }
}
