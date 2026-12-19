import { HitosQueSePrenden } from './HitosQueSePrenden'

type Hito = { anio: number; titulo: string; texto: string }

/**
 * "Nuestra historia": línea de tiempo en un recuadro crema con esquinas redondeadas (17/12/2026; antes una
 * banda oscura de borde a borde). Horizontal en web, en dos columnas en tablet y vertical en el celular. La
 * línea es gris y termina en naranja; el último hito va relleno y, si es de este año, dice "Hoy".
 */
export function Historia({
  hitos,
  anioActual,
  titulo = 'Nuestra historia',
}: {
  hitos: Hito[]
  anioActual: number
  /** Sin título cuando va dentro del texto de Quiénes somos, debajo de un subtítulo que ya lo dice */
  titulo?: string | null
}) {
  if (!hitos.length) return null
  const orden = [...hitos].sort((a, b) => a.anio - b.anio)
  return (
    <section
      {...(titulo ? { 'aria-labelledby': 'titulo-historia' } : { 'aria-label': 'Línea de tiempo' })}
      className={`rounded-[14px] bg-suave px-5 pb-1 md:px-10 md:pb-12 ${titulo ? 'pt-6 md:pt-10' : 'pt-7 md:pt-12'}`}
    >
      {titulo && (
        <h2
          id="titulo-historia"
          className="m-0 mb-6 font-titulos text-2xl leading-tight font-bold md:mb-10 md:text-[28px]"
        >
          {titulo}
        </h2>
      )}
      <div className="relative">
        {/* Línea que une los hitos en web: gris y termina en naranja */}
        <span
          aria-hidden
          className="absolute top-[9px] right-0 left-[9px] hidden h-0.5 rounded-full bg-[linear-gradient(90deg,var(--color-linea)_0%,var(--color-linea)_65%,var(--color-acento)_100%)] lg:block"
        />
        <HitosQueSePrenden className="relative m-0 list-none p-0 md:grid md:grid-cols-2 md:gap-x-8 lg:flex lg:gap-8">
          {orden.map((h, i) => {
            const ultimo = i === orden.length - 1
            return (
              <li
                key={`${h.anio}-${h.titulo}`}
                className="group relative pb-7 pl-9 lg:flex lg:w-[220px] lg:flex-1 lg:flex-col lg:gap-2 lg:pt-9 lg:pb-0 lg:pl-0"
              >
                {!ultimo && (
                  <span aria-hidden className="absolute top-5 -bottom-1 left-[8px] w-0.5 rounded-full bg-linea md:hidden" />
                )}
                <span
                  aria-hidden
                  className={`absolute top-0.5 left-0 z-[2] size-[18px] rounded-full transition-[background-color,border-color,box-shadow] duration-300 ease-out lg:top-0 lg:size-5 ${
                    ultimo
                      ? 'bg-acento shadow-[0_0_0_5px_rgb(192_58_11/0.15)] max-lg:group-data-apagado:bg-linea max-lg:group-data-apagado:shadow-none'
                      : 'border-2 border-acento bg-blanco max-lg:group-data-apagado:border-linea'
                  }`}
                />
                <span
                  className={`block font-titulos text-2xl leading-none font-extrabold transition-colors duration-300 ease-out md:text-[28px] lg:text-[32px] lg:tracking-[-0.01em] max-lg:group-data-apagado:text-meta ${
                    ultimo ? 'text-tinta' : 'text-acento'
                  }`}
                >
                  {ultimo && h.anio >= anioActual ? 'Hoy' : h.anio}
                </span>
                <span className="mt-2 block font-titulos text-lg font-bold md:text-xl lg:mt-0">{h.titulo}</span>
                {h.texto && (
                  <span className="mt-1 block text-sm leading-[1.55] text-texto-2 md:text-[15px] lg:mt-0">{h.texto}</span>
                )}
              </li>
            )
          })}
        </HitosQueSePrenden>
      </div>
    </section>
  )
}
