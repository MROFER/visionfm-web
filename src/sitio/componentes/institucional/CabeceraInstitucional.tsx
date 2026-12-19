import Link from 'next/link'

import type { AjustesSitio } from '../../datos'
import { Publicidad } from '../globales/Publicidad'

/**
 * Cabecera de las páginas de adentro de Institucional (3/12/2026): publicidad, ruta, título y bajada
 * (sin kicker desde el 11/12/2026). La usan Quiénes somos (sin bajada desde el 17/12/2026) y Equipo, y el
 * armazón de los formularios.
 */
export function CabeceraInstitucional({
  ajustes,
  miga,
  titulo,
  bajada,
  publicidad = 'institucional-formularios',
}: {
  ajustes: AjustesSitio
  /** Nombre de la página en la ruta; sin él no hay ruta (Contacto) */
  miga?: string
  titulo: string
  /** Quiénes somos no lleva: su texto arranca con el subtítulo de la primera parte */
  bajada?: React.ReactNode
  publicidad?: 'institucional' | 'institucional-formularios'
}) {
  return (
    <>
      <div className="contenedor pt-4 md:pt-7">
        <Publicidad ubicacion={publicidad} aviso={ajustes.avisoPropio} />
      </div>
      <div className="contenedor">
        {miga ? (
          <nav aria-label="Ruta" className="pt-5 text-[13px] text-meta md:pt-8">
            {/* En el celular, la vuelta con la misma flechita que la película en Cinevisión (15/12/2026) */}
            <Link href="/institucional" className="font-bold text-meta no-underline md:hidden">
              <span aria-hidden>‹</span> Institucional
            </Link>
            <span className="hidden gap-2 md:flex">
              <Link href="/institucional" className="text-meta">
                Institucional
              </Link>
              <span aria-hidden>/</span>
              <span aria-current="page">{miga}</span>
            </span>
          </nav>
        ) : null}
        <div
          className={`flex flex-col gap-2 md:max-w-[760px] md:gap-2.5 ${miga ? 'pt-5 md:pt-8' : 'pt-5 md:pt-9'}`}
        >
          <h1 className="m-0 font-titulos text-[34px] leading-[1.05] font-extrabold tracking-[-0.01em] md:text-[64px] md:leading-none md:tracking-[-0.02em]">
            {titulo}
          </h1>
          {bajada ? (
            <div className="mt-1 flex flex-col gap-3 text-[17px] leading-[1.6] text-texto-2 md:mt-2 md:text-lg [&_p]:m-0">
              {bajada}
            </div>
          ) : null}
        </div>
      </div>
    </>
  )
}
