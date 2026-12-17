import type { Metadata } from 'next'

import { CabeceraInstitucional } from '@/sitio/componentes/institucional/CabeceraInstitucional'
import { Historia } from '@/sitio/componentes/institucional/Historia'
import {
  Apertura,
  Cierre,
  EquipoEnBreve,
  Pilares,
  Seccion,
} from '@/sitio/componentes/institucional/QuienesSomos'
import { Migas } from '@/sitio/componentes/ui/Migas'
import { obtenerAjustes } from '@/sitio/datos'
import { obtenerEquipo, obtenerInstitucional } from '@/sitio/datos/institucional'
import { hoyEnMontevideo } from '@/sitio/lib/fecha'

export const metadata: Metadata = {
  title: 'Quiénes somos',
  description:
    'Visión FM 96.5: la radio popular, musical, cultural y feminista de Fray Bentos, y nuestra historia.',
}

/** El orden de las áreas en Equipo, para las caras de la sección del equipo */
const AREAS = ['produccion-general', 'direccion', 'conduccion', 'tecnico', 'columnistas'] as const

// Quiénes somos (3/12/2026; rediseño del 17/12/2026): contada como una historia. Debajo del título, la frase de
// apertura y el texto principal; después las secciones numeradas que carga la radio (la historia con su línea de
// tiempo, la identidad con sus pilares, las raíces, la evolución, el equipo) y un recuadro oscuro de cierre.
export default async function QuienesSomos() {
  const [ajustes, inst, equipo] = await Promise.all([
    obtenerAjustes(),
    obtenerInstitucional(),
    obtenerEquipo(),
  ])
  const anioActual = Number(hoyEnMontevideo().slice(0, 4))
  const personas = AREAS.flatMap((a) => equipo[a])
  const conLineaDeTiempo = inst.secciones.some((s) => s.agregado === 'linea-de-tiempo')
  return (
    <main className="pb-10 md:pb-20">
      <Migas
        pasos={[{ nombre: 'Institucional', ruta: '/institucional' }, { nombre: 'Quiénes somos' }]}
      />
      <CabeceraInstitucional
        ajustes={ajustes}
        publicidad="institucional"
        miga="Quiénes somos"
        titulo="Quiénes somos"
      />
      <div className="contenedor flex flex-col gap-12 pt-8 md:gap-20 md:pt-14">
        <Apertura
          frase={inst.fraseQuienesSomos ?? 'Una voz propia.\nUna historia compartida.'}
          texto={inst.quienesSomos}
        />
        {inst.secciones.map((s, i) => (
          <Seccion
            key={s.id}
            numero={i + 1}
            etiqueta={s.etiqueta}
            titulo={s.titulo}
            texto={s.texto}
            columna={
              s.agregado === 'pilares' ? (
                <Pilares pilares={inst.pilares} />
              ) : s.agregado === 'equipo' ? (
                <EquipoEnBreve personas={personas} />
              ) : null
            }
            debajo={
              s.agregado === 'linea-de-tiempo' ? (
                <Historia hitos={inst.hitos} anioActual={anioActual} titulo={null} />
              ) : null
            }
          />
        ))}
        {/* Si ninguna sección la lleva, la línea de tiempo va sola, con su título */}
        {!conLineaDeTiempo && <Historia hitos={inst.hitos} anioActual={anioActual} />}
        <Cierre
          frase={
            inst.cierreQuienesSomos ??
            'Una historia que sigue sonando.\nUna voz que sigue creciendo.'
          }
        />
      </div>
    </main>
  )
}
