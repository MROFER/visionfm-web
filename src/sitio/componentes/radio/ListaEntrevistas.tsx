import Link from 'next/link'

import { fotoEnPantalla, type TarjetaEntrevista } from '../../datos/formas'
import { fechaDia } from '../../lib/fecha'
import { duracionAudio } from '../../lib/formato'
import { Foto } from '../ui/Foto'
import { BotonEntrevista } from './BotonEntrevista'
import { EntrevistaConConsola } from './consola/EntrevistaConConsola'
import { ZonaReproductorGrande } from './ZonaReproductorGrande'

const enlace = (e: TarjetaEntrevista) => `/radio/entrevistas/${e.slug}`

/**
 * Entrevista destacada. En la página de la entrevista es su encabezado: el título es el h1. En web, desde
 * 1024 px, va la sección con la consola (13/12/2026); en el celular y la tablet, la tarjeta con el título y
 * el play (14/12/2026). Se arman las dos y cada pantalla muestra la suya.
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
      <TarjetaCelular entrevista={e} enPagina={enPagina} />
      {/* Solo la consola cuenta como reproductor grande: en el celular la tarjeta no tiene reproductor, así
          que la barra de abajo se ve siempre que algo suena */}
      <ZonaReproductorGrande id={e.id} className="hidden lg:block">
        <EntrevistaConConsola entrevista={e} enPagina={enPagina} />
      </ZonaReproductorGrande>
    </div>
  )
}

/**
 * Celular y tablet (14/12/2026): una tarjeta con el título primero, todo parejo, y abajo la firma (foto
 * del programa, nombre, fecha y duración) con el play blanco de las miniaturas. El reproductor es la barra
 * de abajo: así nunca hay dos reproductores en pantalla.
 */
function TarjetaCelular({ entrevista: e, enPagina }: { entrevista: TarjetaEntrevista; enPagina: boolean }) {
  const Titulo = enPagina ? 'h1' : 'h2'
  const titulo = `${e.entrevistado}: ${e.tema}`
  const foto = fotoEnPantalla(e)
  return (
    <article className="flex flex-col gap-4 rounded-[6px] border border-linea bg-blanco px-3.5 pt-4 pb-3.5 md:gap-5 md:p-6 lg:hidden">
      <Titulo className="m-0 font-[family-name:var(--fuente-entrevista-titulo)] text-[26px] leading-[1.12] font-bold text-pretty md:text-[36px] md:leading-[1.1]">
        {enPagina ? (
          titulo
        ) : (
          <Link href={enlace(e)} className="no-underline hover:text-acento-hover">
            {titulo}
          </Link>
        )}
      </Titulo>
      <div className="flex items-center gap-2.5">
        {foto && (
          <Foto
            imagen={foto}
            sizes="40px"
            prioridad
            className="size-10 shrink-0 overflow-hidden rounded-full shadow-[0_0_0_2px_var(--color-blanco),0_0_0_3px_rgba(19,22,29,0.08)]"
          />
        )}
        <span className="flex min-w-0 flex-1 flex-col text-[13px] leading-[1.35] text-meta">
          {e.programa && <span className="font-semibold text-tinta">{e.programa.nombre}</span>}
          <span>{[fechaDia(e.fecha), e.duracion && duracionAudio(e.duracion)].filter(Boolean).join(' · ')}</span>
        </span>
        <BotonEntrevista
          entrevista={e}
          tamano={18}
          className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-tinta bg-blanco text-tinta shadow-[0_1px_3px_rgba(0,0,0,0.25)] hover:bg-tinta hover:text-blanco aria-pressed:bg-tinta aria-pressed:text-blanco"
        />
      </div>
      {!e.audio && (
        <p className="m-0 text-[13px] text-meta">El audio de esta entrevista todavía no está disponible.</p>
      )}
    </article>
  )
}
