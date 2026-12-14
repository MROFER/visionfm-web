import type { Metadata } from 'next'

import { Publicidad } from '@/sitio/componentes/globales/Publicidad'
import {
  TarjetasInstitucional,
  type TarjetaInstitucional,
} from '@/sitio/componentes/institucional/TarjetasInstitucional'
import { Migas } from '@/sitio/componentes/ui/Migas'
import { obtenerAjustes } from '@/sitio/datos'

export const metadata: Metadata = {
  title: 'Institucional',
  description:
    'Quiénes somos, el equipo, cómo sumarte, enviar tu música, publicidad y contacto de Visión FM 96.5.',
}

const TARJETAS: TarjetaInstitucional[] = [
  {
    href: '/institucional/nosotros',
    icono: 'radio',
    titulo: 'Quiénes somos',
    detalle: 'La radio, la redacción y Cinevisión, y nuestra historia desde 2005.',
  },
  {
    href: '/institucional/equipo',
    icono: 'equipo',
    titulo: 'Equipo',
    detalle: 'Las voces y las personas que hacen Visión todos los días.',
  },
  {
    href: '/institucional/sumarse',
    icono: 'sumarse',
    titulo: 'Ser parte',
    detalle: 'Columnistas, colaboradores, pasantías y propuestas de programas.',
  },
  {
    href: '/institucional/musica',
    icono: 'musica',
    titulo: 'Tu música',
    detalle: '¿Tenés una banda o sos solista? Mandanos tu material.',
  },
  {
    href: '/institucional/publicidad',
    icono: 'publicidad',
    titulo: 'Publicidad',
    detalle: 'Tu marca en la radio, en el sitio y en el cine.',
  },
  {
    href: '/institucional/contacto',
    icono: 'contacto',
    titulo: 'Contacto',
    detalle: 'Para noticias, avisos o salir al aire.',
  },
]

// Institucional (3/12/2026): seis tarjetas, una por página. Ya no es una sola página larga con anclas.
export default async function Institucional() {
  const ajustes = await obtenerAjustes()
  return (
    <main className="pb-8 md:pb-20">
      <Migas pasos={[{ nombre: 'Institucional' }]} />
      <div className="contenedor pt-4 md:pt-7">
        <Publicidad ubicacion="institucional" aviso={ajustes.avisoPropio} />
      </div>
      <div className="contenedor pt-4 md:pt-9">
        <h1 className="m-0 mb-5 font-titulos text-[34px] leading-[1.05] font-extrabold tracking-[-0.01em] md:mb-10 md:text-[64px] md:leading-none md:tracking-[-0.02em]">
          Radio, noticias y cine en Fray Bentos
        </h1>
        <TarjetasInstitucional tarjetas={TARJETAS} />
      </div>
    </main>
  )
}
