import type { Metadata } from 'next'

import { CabeceraInstitucional } from '@/sitio/componentes/institucional/CabeceraInstitucional'
import { EquipoRadio } from '@/sitio/componentes/institucional/EquipoRadio'
import { Migas } from '@/sitio/componentes/ui/Migas'
import { obtenerAjustes } from '@/sitio/datos'
import { obtenerEquipo } from '@/sitio/datos/institucional'

export const metadata: Metadata = {
  title: 'Equipo',
  description:
    'Las voces y las personas que hacen Visión FM 96.5 todos los días: dirección, conducción, columnistas y técnica.',
}

// Equipo (3/12/2026): las tarjetas por áreas, en su propia página. Antes era una sección de Institucional.
export default async function Equipo() {
  const [ajustes, equipo] = await Promise.all([obtenerAjustes(), obtenerEquipo()])
  return (
    <main className="pb-10 md:pb-20">
      <Migas pasos={[{ nombre: 'Institucional', ruta: '/institucional' }, { nombre: 'Equipo' }]} />
      <CabeceraInstitucional
        ajustes={ajustes}
        publicidad="institucional"
        miga="Equipo"
        kicker="Institucional"
        titulo="Equipo"
        bajada={<p>Las voces y las personas que hacen Visión todos los días.</p>}
      />
      <div className="contenedor">
        <section
          id="equipo"
          aria-label="Equipo por áreas"
          className="mt-6 border-t border-linea pt-6 md:mt-11 md:border-t-[3px] md:border-tinta md:pt-9"
        >
          <EquipoRadio grupos={equipo} />
        </section>
      </div>
    </main>
  )
}
