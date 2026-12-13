import Link from 'next/link'

import { fotoEnPantalla, type TarjetaEntrevista } from '../../datos/formas'
import { fechaDia } from '../../lib/fecha'
import { reloj } from '../../lib/formato'
import { Foto } from '../ui/Foto'
import { AvanceEntrevista, BotonEntrevista } from './BotonEntrevista'
import { EntrevistaConConsola } from './consola/EntrevistaConConsola'

const enlace = (e: TarjetaEntrevista) => `/radio/entrevistas/${e.slug}`

/**
 * Entrevista destacada. En la página de la entrevista es su encabezado: el título es el h1. En web, desde
 * 1024 px, va la sección con la consola (13/12/2026); en el celular y la tablet, el bloque oscuro de
 * siempre. Se arman las dos y cada pantalla muestra la suya.
 */
export function EntrevistaDestacada({
  entrevista: e,
  enPagina = false,
}: {
  entrevista: TarjetaEntrevista
  enPagina?: boolean
}) {
  return (
    <div id={enPagina ? undefined : e.slug} className="mb-6 scroll-mt-4 md:mb-10 lg:mb-12">
      <BloqueOscuro entrevista={e} enPagina={enPagina} />
      <EntrevistaConConsola entrevista={e} enPagina={enPagina} className="hidden lg:block" />
    </div>
  )
}

/** Celular y tablet: el bloque oscuro con foto, resumen y reproductor con avance. */
function BloqueOscuro({ entrevista: e, enPagina }: { entrevista: TarjetaEntrevista; enPagina: boolean }) {
  const Titulo = enPagina ? 'h1' : 'h2'
  const titulo = `${e.entrevistado}: ${e.tema}`
  const foto = fotoEnPantalla(e)
  return (
    <article className="flex flex-col gap-5 bg-tinta p-3 text-blanco md:flex-row md:flex-wrap md:gap-8 md:p-8 lg:hidden">
      {foto && (
        <Foto
          imagen={foto}
          sizes="(min-width: 768px) 300px, 100vw"
          prioridad
          className="aspect-[16/10] h-auto w-full md:aspect-square md:w-[300px] md:flex-none"
        />
      )}
      <div className={`flex min-w-0 flex-col gap-2.5 px-1 pb-1 md:flex-[1_1_420px] md:gap-3.5 md:p-0 ${foto ? '' : 'pt-2 md:pt-0'}`}>
        <span className="text-[11px] font-extrabold tracking-[0.12em] text-vivo-claro uppercase md:text-xs">
          {enPagina ? 'Entrevista' : 'Destacada'} · {fechaDia(e.fecha)}
        </span>
        <Titulo className="m-0 font-titulos text-2xl leading-[1.1] font-extrabold md:text-[40px] md:leading-[1.08]">
          {enPagina ? (
            titulo
          ) : (
            <Link href={enlace(e)} className="no-underline hover:text-vivo-claro">
              {titulo}
            </Link>
          )}
        </Titulo>
        {e.resumen && (
          <p className={`m-0 max-w-[620px] text-base leading-[1.6] text-oscuro-1 ${enPagina ? '' : 'hidden md:block'}`}>
            {e.resumen}
          </p>
        )}
        <span className="text-[13px] text-oscuro-1 md:text-sm">
          {[e.programa && `En ${e.programa.nombre}`, e.duracion && reloj(e.duracion)].filter(Boolean).join(' · ')}
        </span>
        {e.audio ? (
          <div className="mt-auto flex items-center gap-3 pt-2 md:gap-4">
            <BotonEntrevista
              entrevista={e}
              tamano={22}
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-acento text-blanco hover:bg-acento-hover md:size-16"
            />
            <AvanceEntrevista entrevista={e} />
          </div>
        ) : (
          <p className="m-0 text-[13px] text-oscuro-2">El audio de esta entrevista todavía no está disponible.</p>
        )}
      </div>
    </article>
  )
}
