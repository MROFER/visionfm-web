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
        kicker="Institucional"
        titulo="Quiénes somos"
        bajada={
          inst.quienesSomos ? (
            <RichText data={inst.quienesSomos} />
          ) : (
            <p>
              Visión es un medio de Fray Bentos que reúne una radio, la FM 96.5; una redacción de
              noticias locales; y Cinevisión, el cine que funciona en el mismo edificio.
            </p>
          )
        }
      />
      <div className="contenedor pt-8 md:pt-14">
        <Historia hitos={inst.hitos} anioActual={Number(hoyEnMontevideo().slice(0, 4))} />
      </div>
    </main>
  )
}
