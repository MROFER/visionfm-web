import type { Franja } from '../../lib/franjas'
import { CarruselFranjas } from './CarruselFranjas'
import { INSIGNIAS, Insignia, type TipoInsignia } from './Insignia'

/** Los tres pilares del sitio original. */
const PILARES = [
  {
    titulo: 'Diálogos que conectan',
    texto:
      'Generamos espacios de diálogo profundo con figuras destacadas y abordamos temas sociales relevantes, promoviendo la reflexión y el debate.',
  },
  {
    titulo: 'Cultura y arte',
    texto:
      'Exploramos el mundo del arte en sus diversas manifestaciones, desde la literatura y el cine hasta las artes visuales, con entrevistas a artistas y análisis de obras.',
  },
  {
    titulo: 'Bienestar integral',
    texto:
      'Ofrecemos herramientas para el cuidado de la salud mental y el bienestar espiritual, acercando conceptos de astrología y psicología para la vida cotidiana.',
  },
]

/**
 * "Una radio diversa y comprometida", debajo de la grilla (boceto del 19/12/2026, contenido de la página de
 * programación del sitio original): el título y, a la derecha, el +50 con su texto como un solo bloque, con la
 * parte de arriba del +50 a la altura de la parte de arriba del título. Debajo, los tres pilares y el carrusel
 * de franjas.
 */
export function RadioDiversa({ franjas }: { franjas: (Franja & { texto?: string })[] }) {
  return (
    <section aria-labelledby="titulo-radio-diversa" className="mt-12 md:mt-20">
      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between md:gap-10">
        <h2
          id="titulo-radio-diversa"
          className="m-0 font-titulos text-[30px] leading-[1.08] font-extrabold tracking-[-0.02em] md:text-[44px]"
        >
          Una radio diversa y
          <br />
          comprometida
        </h2>
        <p className="m-0 flex items-center gap-4 md:mt-[7px] md:gap-5">
          <span className="font-titulos text-[52px] leading-[0.8] font-extrabold tracking-[-0.03em] text-acento md:text-[64px]">
            +50
          </span>
          <span className="text-sm leading-normal text-texto-2 md:text-[15px]">
            <strong className="font-bold text-tinta">programas semanales</strong> con una rica variedad de
            contenidos,
            <br className="hidden md:inline" /> para volver a la raíz de la FM: la música y el diálogo profundo.
          </span>
        </p>
      </div>

      <ul className="m-0 mt-6 grid list-none gap-3 p-0 md:mt-8 md:grid-cols-3 md:gap-5">
        {PILARES.map((p) => (
          <li key={p.titulo} className="rounded-[8px] bg-suave p-5 md:px-7 md:py-6">
            <span aria-hidden className="mb-4 block h-[3px] w-7 bg-acento" />
            <h3 className="m-0 font-titulos text-lg font-bold md:text-[19px]">{p.titulo}</h3>
            <p className="m-0 mt-2 text-[13px] leading-[1.55] text-texto-2 md:text-sm">{p.texto}</p>
          </li>
        ))}
      </ul>

      <div className="mt-3 md:mt-5">
        <CarruselFranjas franjas={franjas} />
      </div>
    </section>
  )
}

/** Las dos insignias arriba a la derecha del título (pastillas en el celular): llevan a su explicación. */
export function InsigniasArriba() {
  const tipos: TipoInsignia[] = ['excelencia', 'genero']
  return (
    <>
      <ul className="m-0 hidden list-none gap-3 p-0 md:flex">
        {tipos.map((t) => (
          <li key={t}>
            <a href={`#insignia-${t}`} title={INSIGNIAS[t].titulo} className="block transition-transform hover:scale-105">
              <Insignia tipo={t} className="size-[72px]" />
            </a>
          </li>
        ))}
      </ul>
      <ul className="m-0 flex list-none flex-col items-start gap-2 p-0 md:hidden">
        {tipos.map((t) => (
          <li key={t}>
            <a
              href={`#insignia-${t}`}
              className="flex items-center gap-2 rounded-full bg-suave py-1 pr-3.5 pl-1 text-[13px] font-semibold text-tinta no-underline"
            >
              <Insignia tipo={t} className="size-7" />
              {INSIGNIAS[t].corto}
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}

/** La explicación de cada insignia, al final de la página. */
export function InsigniasExplicadas({ textos }: { textos: Partial<Record<TipoInsignia, string>> }) {
  const tipos: TipoInsignia[] = ['excelencia', 'genero']
  return (
    <section aria-label="Nuestras insignias" className="mt-12 border-t-[3px] border-tinta pt-8 md:mt-20 md:pt-12">
      <ul className="m-0 flex list-none flex-col gap-10 p-0 md:gap-12">
        {tipos.map((t) => (
          <li
            key={t}
            id={`insignia-${t}`}
            className="flex scroll-mt-24 flex-col gap-4 md:flex-row md:items-center md:gap-10"
          >
            <Insignia tipo={t} className="size-24 shrink-0 md:size-[120px]" />
            <div className="flex flex-col gap-2">
              <h2 className="m-0 font-titulos text-[26px] leading-[1.1] font-extrabold tracking-[-0.015em] md:text-[32px]">
                {INSIGNIAS[t].titulo}
              </h2>
              {textos[t] && (
                <p className="m-0 max-w-[640px] text-[15px] leading-[1.6] text-texto-2 md:text-base">{textos[t]}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
