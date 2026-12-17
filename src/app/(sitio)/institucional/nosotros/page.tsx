import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'

import { CabeceraInstitucional } from '@/sitio/componentes/institucional/CabeceraInstitucional'
import { Historia } from '@/sitio/componentes/institucional/Historia'
import { Migas } from '@/sitio/componentes/ui/Migas'
import { obtenerAjustes } from '@/sitio/datos'
import { obtenerInstitucional } from '@/sitio/datos/institucional'
import { hoyEnMontevideo } from '@/sitio/lib/fecha'

export const metadata: Metadata = {
  title: 'Quiénes somos',
  description:
    'Visión FM 96.5: la radio, la redacción y Cinevisión en Fray Bentos, y nuestra historia.',
}

// Quiénes somos (3/12/2026): el texto de la radio y la línea de tiempo de «Nuestra historia», en su propia
// página. Antes era la primera sección de Institucional.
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
          inst.quienesSomos ? (
            <RichText data={inst.quienesSomos} />
          ) : (
            <p>
              Visión FM 96.5 es la radio de Fray Bentos desde 2005. Hoy reúne la radio, una redacción de
              noticias locales y Cinevisión, el cine que funciona en el mismo edificio.
            </p>
          )
        }
      />
      <div className="contenedor flex flex-col gap-8 pt-7 md:gap-12 md:pt-12">
        <Historia hitos={inst.hitos} anioActual={Number(hoyEnMontevideo().slice(0, 4))} />
      </div>
    </main>
  )
}
