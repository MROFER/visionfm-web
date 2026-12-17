import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'

import { CabeceraInstitucional } from '@/sitio/componentes/institucional/CabeceraInstitucional'
import { Caminos } from '@/sitio/componentes/institucional/Caminos'
import { Historia } from '@/sitio/componentes/institucional/Historia'
import { convertidoresNota } from '@/sitio/componentes/noticias/convertidores'
import { Migas } from '@/sitio/componentes/ui/Migas'
import { obtenerAjustes } from '@/sitio/datos'
import { obtenerInstitucional } from '@/sitio/datos/institucional'
import { hoyEnMontevideo } from '@/sitio/lib/fecha'

export const metadata: Metadata = {
  title: 'Quiénes somos',
  description:
    'Visión FM 96.5: la radio, la redacción y Cinevisión en Fray Bentos, y nuestra historia.',
}

// Quiénes somos (3/12/2026; rediseño del 17/12/2026): debajo del título, una frase que dice qué es Visión; después
// el relato de la radio, con la letra de las notas; la línea de tiempo de «Nuestra historia», y un cierre con tres
// caminos: escuchar en vivo, el equipo y sumarse.
export default async function QuienesSomos() {
  const [ajustes, inst] = await Promise.all([obtenerAjustes(), obtenerInstitucional()])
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
        bajada={
          // La frase que dice qué es Visión va más grande y más oscura que el relato que sigue
          <p className="text-xl leading-[1.45] text-tinta md:text-2xl md:leading-[1.4]">
            {inst.fraseQuienesSomos ??
              'Visión FM 96.5 es la radio de Fray Bentos desde 2005. Hoy reúne la radio, una redacción de noticias locales y Cinevisión, el cine que funciona en el mismo edificio.'}
          </p>
        }
      />
      <div className="contenedor flex flex-col gap-10 pt-7 md:gap-16 md:pt-12">
        {inst.quienesSomos && (
          <section aria-label="Nuestro relato" className="cuerpo-nota max-w-[728px]">
            <RichText data={inst.quienesSomos} converters={convertidoresNota()} />
          </section>
        )}
        <Historia hitos={inst.hitos} anioActual={Number(hoyEnMontevideo().slice(0, 4))} />
        <Caminos />
      </div>
    </main>
  )
}
