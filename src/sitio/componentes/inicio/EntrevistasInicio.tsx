import Link from 'next/link'

import type { TarjetaEntrevista } from '../../datos/formas'
import { EntrevistaEnFila } from '../radio/EntrevistaEnFila'
import { IconoChevron, IconoFlecha, IconoMicrofono } from '../ui/iconos'
import { TituloSeccion } from '../ui/TituloSeccion'

/**
 * Últimas entrevistas. El play las pasa con el mismo audio de la radio y el nombre lleva a la página de
 * cada una. Sin buscador: para buscar se entra por "Todas las entrevistas", que en web va al lado del
 * título y en el celular al final. En el celular, según el boceto del 8/12/2026: tarjetas con la foto y
 * el play encima, y el programa, la fecha y la duración en una línea. Desde el 10/12/2026 la misma tarjeta va en
 * tablet y web, con la foto del tamaño del celular y letras más grandes.
 */
export function EntrevistasInicio({ entrevistas }: { entrevistas: TarjetaEntrevista[] }) {
  return (
    <section id="radio" className="contenedor pt-6 pb-6 lg:border-b lg:border-linea lg:pt-12 lg:pb-10">
      <TituloSeccion
        titulo="Últimas entrevistas"
        bajada="Charlas, análisis y voces en primera persona."
        limpioEnCelular
        grandeEnTablet
      >
        <Link
          href="/radio/entrevistas"
          className="etiqueta hidden items-center gap-2 tracking-[0.08em] no-underline lg:flex"
        >
          Todas las entrevistas
          <IconoFlecha />
        </Link>
      </TituloSeccion>
      {entrevistas.length ? (
        <ol className="m-0 mt-[18px] flex list-none flex-col gap-2 p-0 md:mt-6 md:gap-3">
          {entrevistas.map((e) => (
            <li key={e.id}>
              <EntrevistaEnFila entrevista={e} />
            </li>
          ))}
        </ol>
      ) : (
        <p className="py-6 text-texto-2">Todavía no hay entrevistas publicadas.</p>
      )}
      {/* En el celular, las dos líneas miden lo mismo: la de abajo va más grande para igualar a la negrita */}
      <Link
        href="/radio/entrevistas"
        className="mt-3.5 flex items-center gap-2.5 rounded-[3px] bg-tinta px-3 py-[13px] text-blanco no-underline hover:bg-acento lg:hidden"
      >
        <IconoMicrofono tamano={24} className="shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="inline-flex flex-col gap-0.5">
            <span className="font-titulos text-[min(14.5px,calc((100vw-120px)/18.7))] leading-[1.25] font-bold whitespace-nowrap">
              Escuchá de nuevo todas las entrevistas
            </span>
            <span className="text-[min(13.9px,calc((100vw-120px)/19.5))] whitespace-nowrap text-oscuro-2">
              También disponibles en Spotify y YouTube
            </span>
          </span>
        </span>
        <IconoChevron className="shrink-0 text-oscuro-2" />
      </Link>
    </section>
  )
}
