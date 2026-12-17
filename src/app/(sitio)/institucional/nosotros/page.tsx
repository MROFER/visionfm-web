import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import { Fragment } from 'react'

import type { Institucional } from '@/payload-types'
import { CabeceraInstitucional } from '@/sitio/componentes/institucional/CabeceraInstitucional'
import { Historia } from '@/sitio/componentes/institucional/Historia'
import { convertidoresNota } from '@/sitio/componentes/noticias/convertidores'
import { Migas } from '@/sitio/componentes/ui/Migas'
import { obtenerAjustes } from '@/sitio/datos'
import { obtenerInstitucional } from '@/sitio/datos/institucional'
import { hoyEnMontevideo } from '@/sitio/lib/fecha'

export const metadata: Metadata = {
  title: 'Quiénes somos',
  description:
    'Visión FM 96.5 nació en Fray Bentos en 2005 y hoy reúne la radio, una redacción de noticias locales y Cinevisión.',
}

type Texto = NonNullable<Institucional['quienesSomos']>

/**
 * El texto en tramos, cortado donde la radio puso el bloque «Línea de tiempo». La línea de tiempo va entre un
 * tramo y el siguiente, fuera del texto, así no toma los estilos de las listas de las notas.
 */
function tramos(texto: Texto): Texto[] {
  const partes: Texto['root']['children'][] = [[]]
  for (const nodo of texto.root.children) {
    const bloque = nodo.fields as { blockType?: string } | undefined
    if (nodo.type === 'block' && bloque?.blockType === 'lineaDeTiempo') partes.push([])
    else partes[partes.length - 1].push(nodo)
  }
  return partes.map((children) => ({ ...texto, root: { ...texto.root, children } }))
}

// Quiénes somos (3/12/2026; versión corta del 17/12/2026): el texto que carga la radio, con un subtítulo para cada
// parte y la letra de las notas, y la línea de tiempo donde esté su bloque (sin él, al final, con su título). Sin
// botones: por ahora es solo el texto, y cómo se ve se define después.
export default async function QuienesSomos() {
  const [ajustes, inst] = await Promise.all([obtenerAjustes(), obtenerInstitucional()])
  const anioActual = Number(hoyEnMontevideo().slice(0, 4))
  const partes = inst.quienesSomos ? tramos(inst.quienesSomos) : []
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
      <div className="contenedor flex flex-col gap-10 pt-7 md:gap-16 md:pt-12">
        {partes.map((parte, i) => (
          <Fragment key={i}>
            {i > 0 && <Historia hitos={inst.hitos} anioActual={anioActual} titulo={null} />}
            {parte.root.children.length > 0 && (
              <div className="cuerpo-nota quienes-somos max-w-[728px]">
                <RichText data={parte} converters={convertidoresNota()} />
              </div>
            )}
          </Fragment>
        ))}
        {partes.length < 2 && <Historia hitos={inst.hitos} anioActual={anioActual} />}
      </div>
    </main>
  )
}
