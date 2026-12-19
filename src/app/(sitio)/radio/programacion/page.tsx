import type { Metadata } from 'next'

import { Publicidad } from '@/sitio/componentes/globales/Publicidad'
import { GrillaSemanal } from '@/sitio/componentes/radio/GrillaSemanal'
import { InsigniasArriba, InsigniasExplicadas, RadioDiversa } from '@/sitio/componentes/radio/RadioDiversa'
import { Migas } from '@/sitio/componentes/ui/Migas'
import { DatosEstructurados } from '@/sitio/componentes/ui/DatosEstructurados'
import { obtenerAjustes, obtenerExcepciones, obtenerProgramacion } from '@/sitio/datos'
import { urlDelSitio } from '@/sitio/lib/compartir'
import { franjasDelDia } from '@/sitio/lib/franjas'
import { programacionDelDia, proximaSemana } from '@/sitio/lib/grilla'
import { emisiones } from '@/sitio/seo/estructurados'

export const metadata: Metadata = {
  title: 'Programación',
  description:
    'Más de 50 programas semanales en Visión 96.5 FM: la grilla día por día, nuestras franjas y lo que nos define.',
}

const SUBTITULO =
  'Un mosaico de voces y sonidos diseñado para resonar con los intereses y necesidades de nuestra comunidad.'

/** Textos de las insignias, del sitio original. La de excelencia todavía no tiene texto propio. */
const TEXTOS_INSIGNIAS = {
  genero:
    'Nuestros programas musicales son creados con perspectiva de género, con contenido paritario. La música también es patriarcal, y desde Visión estamos comprometidas a dar también esta batalla.',
}

// Programación (design/LEEME.md, sección 7): pestañas por día, con el programa al aire remarcado y
// primero, y una publicidad arriba y otra al final de la grilla. Sin "Las voces de Visión" (17/12/2026): el
// equipo está en Institucional. Con el contenido de la página de programación del sitio original (19/12/2026):
// las dos insignias junto al título, "Una radio diversa y comprometida" con los pilares y las franjas debajo de
// la grilla, y la explicación de las insignias al final
export default async function Programacion() {
  const [ajustes, programas, excepciones] = await Promise.all([
    obtenerAjustes(),
    obtenerProgramacion(),
    obtenerExcepciones(),
  ])
  // Lo que sale al aire de hoy a seis días, con los cambios de grilla, para buscadores y asistentes
  const semana = Object.values(proximaSemana(new Date()))
    .sort()
    .flatMap((fecha) => programacionDelDia(programas, fecha, excepciones))

  return (
    <main className="pb-10 md:pb-20">
      <DatosEstructurados nodos={emisiones(urlDelSitio().origin, semana)} />
      <Migas pasos={[{ nombre: 'Programación' }]} />
      <div className="contenedor pt-4 md:pt-8">
        <Publicidad ubicacion="radio-programacion" aviso={ajustes.avisoPropio} />
      </div>
      <div className="contenedor pt-4 md:pt-9">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-8 md:border-b-[3px] md:border-tinta md:pb-5">
          <div className="flex flex-col gap-2 md:gap-2.5">
            <h1 className="m-0 font-titulos text-[40px] leading-none font-extrabold tracking-[-0.02em] md:text-[64px]">
              Programación
            </h1>
            <p className="m-0 max-w-[560px] text-[15px] leading-normal text-texto-2 md:text-[17px]">{SUBTITULO}</p>
          </div>
          <InsigniasArriba />
        </div>
        <div className="mt-4 md:mt-0">
          <GrillaSemanal programas={programas} />
        </div>

        <RadioDiversa franjas={franjasDelDia(programas)} />

        <InsigniasExplicadas textos={TEXTOS_INSIGNIAS} />

        <div className="pt-8 md:pt-14">
          <Publicidad ubicacion="radio-programacion-abajo" aviso={ajustes.avisoPropio} />
        </div>
      </div>
    </main>
  )
}
