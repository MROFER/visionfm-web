import Link from 'next/link'
import { IconoFlecha } from '../ui/iconos'

export type IconoInstitucional =
  | 'radio'
  | 'equipo'
  | 'sumarse'
  | 'musica'
  | 'publicidad'
  | 'contacto'

export type TarjetaInstitucional = {
  href: string
  titulo: string
  detalle: string
  icono: IconoInstitucional
}

/** Íconos de línea fina, uno por puerta. */
const ICONOS: Record<IconoInstitucional, string> = {
  radio: 'M4 9h16v11H4zM8 9l8-5M8 14.5h3M15.5 14.5h.01',
  equipo:
    'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M17 11a2.5 2.5 0 1 0 0-5M21 20c0-2.6-1.6-4.8-4-5.6',
  sumarse: 'M12 5v14M5 12h14',
  musica: 'M9 18V6l11-2v12M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z',
  publicidad: 'M4 10v4h3l6 4V6L7 10zM16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11',
  contacto: 'M4 6h16v12H4zM4 7l8 6 8-6',
}

/**
 * Las seis puertas de Institucional. Desde el 14/12/2026, tarjetas blancas con esquinas redondeadas, borde
 * gris perla y sombra suave (el mismo lenguaje que el recuadro de las pestañas), con un ícono de línea fina
 * arriba a la derecha, que no suma altura, y "Entrar" abajo. Al pasar el mouse (o llegar con Tab) la tarjeta
 * sube un poco, la sombra crece, la flecha avanza y aparece un borde de vidrio con luces que giran (estilos.css,
 * .borde-luz, 15/12/2026). Con "reducir movimiento" solo cambia la sombra. En el
 * celular son más bajas y con menos relleno.
 */
export function TarjetasInstitucional({ tarjetas }: { tarjetas: TarjetaInstitucional[] }) {
  return (
    <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 md:gap-5 lg:grid-cols-3 lg:gap-6">
      {tarjetas.map((t) => (
        <li key={t.href} className="flex">
          <Link
            href={t.href}
            className="group borde-luz relative flex flex-1 flex-col gap-1 rounded-[12px] border border-linea bg-blanco px-4 py-3.5 text-tinta no-underline shadow-[0_2px_6px_rgb(1_16_35/0.06),0_10px_24px_rgb(1_16_35/0.06)] transition-[translate,box-shadow] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-1 hover:shadow-[0_4px_10px_rgb(1_16_35/0.08),0_18px_36px_rgb(1_16_35/0.12)] focus-visible:-translate-y-1 motion-reduce:transition-shadow motion-reduce:hover:translate-y-0 sm:min-h-[132px] sm:gap-2 sm:p-5 md:min-h-[220px] md:gap-3 md:p-7"
          >
            <span
              aria-hidden
              className="absolute top-3 right-3 grid size-9 place-items-center rounded-[10px] bg-suave md:top-5 md:right-5 md:size-11"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-5 md:size-[22px]"
              >
                <path d={ICONOS[t.icono]} />
              </svg>
            </span>
            <h2 className="m-0 pr-11 font-titulos text-[21px] leading-none font-extrabold tracking-[-0.01em] md:pr-12 md:text-[34px]">
              {t.titulo}
            </h2>
            <span className="max-w-[34ch] pr-10 text-[15px] leading-[1.5] text-texto-2 md:pr-0 md:text-base">
              {t.detalle}
            </span>
            <span
              aria-hidden
              className="mt-auto flex items-center gap-2 pt-1 text-xs font-extrabold tracking-[0.1em] uppercase md:pt-4"
            >
              Entrar
              <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-1.5 group-focus-visible:translate-x-1.5 motion-reduce:transition-none">
                <IconoFlecha />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
