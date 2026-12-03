import Link from 'next/link'

import type { AjustesSitio } from '../../datos'
import { Publicidad } from '../globales/Publicidad'

/**
 * Cabecera de las páginas de adentro de Institucional (3/12/2026): publicidad, ruta, kicker, título y
 * bajada. La usan Quiénes somos y Equipo, y el armazón de los formularios.
 */
export function CabeceraInstitucional({
  ajustes,
  miga,
  kicker,
  titulo,
  bajada,
  publicidad = 'institucional-formularios',
}: {
  ajustes: AjustesSitio
  /** Nombre de la página en la ruta; sin él no hay ruta (Contacto) */
  miga?: string
  kicker: string
  titulo: string
  bajada: React.ReactNode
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
            <Link href="/institucional" className="text-meta md:hidden">
              ← Institucional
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
          <span className="text-[11px] font-extrabold tracking-[0.12em] text-acento uppercase md:text-xs">
            {kicker}
          </span>
          <h1 className="m-0 font-titulos text-[34px] leading-[1.05] font-extrabold tracking-[-0.01em] md:text-[64px] md:leading-none md:tracking-[-0.02em]">
            {titulo}
          </h1>
          <div className="mt-1 flex flex-col gap-3 text-[17px] leading-[1.6] text-texto-2 md:mt-2 md:text-lg [&_p]:m-0">
            {bajada}
          </div>
        </div>
      </div>
    </>
  )
}
