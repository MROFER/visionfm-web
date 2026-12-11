import Link from 'next/link'
import { IconoFlecha } from '../ui/iconos'

export type TarjetaInstitucional = { href: string; titulo: string; detalle: string }

/**
 * Las seis puertas de Institucional (3/12/2026): una tarjeta por página. Al pasar el mouse (o llegar con
 * Tab) la tarjeta se oscurece, sube un poco, la línea naranja de arriba se completa y la flecha avanza.
 * Con "reducir movimiento" solo cambia el color.
 */
export function TarjetasInstitucional({ tarjetas }: { tarjetas: TarjetaInstitucional[] }) {
  return (
    <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 md:gap-5 lg:grid-cols-3 lg:gap-6">
      {tarjetas.map((t, i) => (
        <li key={t.href} className="flex">
          <Link
            href={t.href}
            className="group relative isolate flex min-h-[132px] flex-1 flex-col gap-2 overflow-hidden border-2 border-tinta bg-blanco p-5 text-tinta no-underline transition-[background-color,color,translate,box-shadow] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-1 hover:bg-tinta hover:text-blanco hover:shadow-[0_18px_36px_rgb(1_16_35/0.22)] focus-visible:-translate-y-1 focus-visible:bg-tinta focus-visible:text-blanco motion-reduce:transition-colors motion-reduce:hover:translate-y-0 md:min-h-[220px] md:gap-3 md:p-7"
          >
            {/* La línea naranja de arriba crece de izquierda a derecha */}
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-1 origin-left scale-x-[0.18] bg-acento transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100"
            />
            <span
              aria-hidden
              className="text-[11px] font-extrabold tracking-[0.12em] text-acento tabular-nums md:text-xs"
            >
              {String(i + 1).padStart(2, '0')}
            </span>
            <h2 className="m-0 font-titulos text-[24px] leading-none font-extrabold tracking-[-0.01em] md:text-[34px]">
              {t.titulo}
            </h2>
            <span className="max-w-[34ch] text-[15px] leading-[1.5] text-texto-2 transition-colors duration-300 group-hover:text-oscuro-1 group-focus-visible:text-oscuro-1 md:text-base">
              {t.detalle}
            </span>
            <span
              aria-hidden
              className="mt-auto flex items-center gap-2 pt-2 text-xs font-extrabold tracking-[0.1em] uppercase md:pt-4"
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
