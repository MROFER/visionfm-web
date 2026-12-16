import Link from 'next/link'

import { fotoEnPantalla, type TarjetaEntrevista } from '../../datos/formas'
import { fechaCortaConAnio, fechaDia, horaDelDia } from '../../lib/fecha'
import { duracionAudio } from '../../lib/formato'
import { Foto } from '../ui/Foto'
import { IconoMicrofono } from '../ui/iconos'
import { BotonEntrevista } from './BotonEntrevista'
import { MarcaSonando } from './MarcaSonando'

/** Columnas, relleno y espacio de la tarjeta: los comparten el enlace y la capa del play, que van encimados. */
const rejilla = (conHora: boolean, compacta: boolean) =>
  compacta
    ? 'grid grid-cols-[92px_1fr] items-center gap-3 border p-2'
    : `grid grid-cols-[27%_1fr] items-center gap-3 border p-2 md:gap-4 md:pr-5 ${
        conHora ? 'md:grid-cols-[92px_1fr_120px_48px]' : 'md:grid-cols-[92px_1fr_120px]'
      }`

/**
 * Una entrevista en fila: la foto del programa con el play a la izquierda y el nombre, el programa, la fecha y la duración a
 * la derecha. La misma en celular, tablet y web: la foto queda del tamaño del celular (92 × 69, play de 40 px)
 * y en tablet y web crecen las letras (boceto del 10/12/2026). En tablet y web, la fecha va en una columna a la
 * derecha y, en el archivo de Entrevistas, la hora en otra (11/12/2026).
 *
 * Toda la tarjeta es un solo enlace, como las noticias: al tocarla se marca entera y, en el iPhone, al dejar
 * el dedo apretado se levanta entera (11/12/2026). El play no puede ir adentro de un enlace, así que va en
 * una capa encima, en el mismo lugar de la foto.
 *
 * Al pasar el mouse, la tarjeta entera (con el play) se levanta 1 px con una sombra muy leve (16/12/2026, antes 2 px), un cuarto que las
 * tarjetas de Institucional (opción H1, 16/12/2026). Sin movimiento si la persona lo pidió.
 * La que está en el reproductor queda quieta: va con el fondo crema y las barritas (MarcaSonando).
 *
 * `compacta` la deja como en el celular en cualquier pantalla: para columnas angostas, como «Más de…» al
 * costado de cada entrevista en web (14/12/2026).
 */
export function EntrevistaEnFila({
  entrevista: e,
  conHora = false,
  compacta = false,
}: {
  entrevista: TarjetaEntrevista
  /** En el archivo de Entrevistas, en tablet y web, la hora va en otra columna después de la fecha. */
  conHora?: boolean
  compacta?: boolean
}) {
  // En tablet y web, si no es compacta
  const md = (clases: string) => (compacta ? '' : clases)
  return (
    <div className="grid transition-[translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-px motion-reduce:transition-none motion-reduce:hover:translate-y-0 isolate has-[[data-fila-sonando]]:hover:translate-y-0">
      <Link
        href={`/radio/entrevistas/${e.slug}`}
        className={`${rejilla(conHora, compacta)} group col-start-1 row-start-1 rounded-[6px] border-linea no-underline transition-[color,background-color,border-color,box-shadow] duration-200 [-webkit-tap-highlight-color:transparent] hover:border-tinta/30 hover:bg-suave hover:shadow-[0_3px_8px_rgb(1_16_35/0.07)] active:bg-suave [&:has(~[data-fila-sonando])]:hover:shadow-none`}
      >
        <span className="block aspect-[4/3] overflow-hidden rounded-[4px]">
          <Foto imagen={fotoEnPantalla(e)} sizes="120px" className="h-full w-full" />
        </span>
        <span className="flex min-w-0 flex-col gap-[5px]">
          <span
            className={`font-titulos text-sm leading-[1.25] font-bold text-pretty group-hover:text-acento-hover group-active:text-acento ${md('md:text-[20px] md:leading-[1.2] md:font-semibold lg:text-[22px]')}`}
          >
            {e.entrevistado}: {e.tema}
          </span>
          {/* Abajo del título, el programa y la duración. En el celular sigue la fecha en la misma línea; en tablet
              y web la fecha va en una columna a la derecha (opción B del boceto del 11/12/2026) */}
          <span className={`flex flex-wrap items-center gap-x-[3px] text-[11px] text-meta ${md('md:gap-x-1 md:text-[13px]')}`}>
            <span>{e.programa ? `En ${e.programa.nombre}` : 'Visión FM 96.5'}</span>
            {e.duracion ? (
              <>
                <span aria-hidden>·</span>
                <span className="flex items-center gap-[3px]">
                  <IconoMicrofono tamano={11} />
                  {duracionAudio(e.duracion)}
                </span>
              </>
            ) : null}
            <span aria-hidden className={md('md:hidden')}>
              ·
            </span>
            <span className={md('md:hidden')}>{fechaCortaConAnio(e.fecha)}</span>
          </span>
        </span>
        {!compacta && (
          <span className={`hidden text-sm whitespace-nowrap text-meta md:block ${conHora ? '' : 'text-right'}`}>
            {fechaDia(e.fecha)}
          </span>
        )}
        {conHora && (
          <span className="hidden text-right text-sm text-meta tabular-nums md:block">{e.publicadaEn ? horaDelDia(e.publicadaEn) : ''}</span>
        )}
      </Link>
      <div className={`${rejilla(conHora, compacta)} pointer-events-none col-start-1 row-start-1 border-transparent`}>
        <div className="relative aspect-[4/3]">
          <BotonEntrevista
            entrevista={e}
            tamano={18}
            className="pointer-events-auto absolute right-[5px] bottom-[5px] flex size-10 items-center justify-center rounded-full border-2 border-tinta bg-blanco text-tinta shadow-[0_1px_3px_rgba(0,0,0,0.25)] hover:bg-tinta hover:text-blanco"
          />
        </div>
      </div>
      <MarcaSonando id={e.id} />
    </div>
  )
}

/** Columnas de la destacada: la foto más grande, sin la columna de la fecha (va arriba del título). */
const rejillaDestacada =
  'grid grid-cols-[36%_1fr] items-center gap-3 border p-2 md:grid-cols-[176px_1fr] md:gap-6 md:pr-8'

/**
 * La destacada del archivo (boceto del 13/12/2026): la misma fila, más grande. Arriba del título, el micrófono
 * con el programa y la fecha; solo el título, sin bajada. El play es el mismo de las filas, un poco mayor. La
 * consola queda para la página de cada entrevista.
 */
export function EntrevistaDestacadaEnFila({ entrevista: e }: { entrevista: TarjetaEntrevista }) {
  return (
    <div id={e.slug} className="mb-6 grid scroll-mt-4 md:mb-10 transition-[translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-px motion-reduce:transition-none motion-reduce:hover:translate-y-0 isolate has-[[data-fila-sonando]]:hover:translate-y-0">
      <Link
        href={`/radio/entrevistas/${e.slug}`}
        className={`${rejillaDestacada} group col-start-1 row-start-1 rounded-[6px] border-linea no-underline transition-[color,background-color,border-color,box-shadow] duration-200 [-webkit-tap-highlight-color:transparent] hover:border-tinta/30 hover:bg-suave hover:shadow-[0_3px_8px_rgb(1_16_35/0.07)] active:bg-suave [&:has(~[data-fila-sonando])]:hover:shadow-none`}
      >
        <span className="block aspect-[4/3] overflow-hidden rounded-[4px]">
          <Foto imagen={fotoEnPantalla(e)} sizes="(min-width: 768px) 176px, 36vw" prioridad className="h-full w-full" />
        </span>
        <span className="flex min-w-0 flex-col gap-1.5 md:gap-2">
          <span className="flex items-start gap-1.5 text-[11px] leading-[1.35] text-meta md:items-center md:gap-2 md:text-sm">
            <IconoMicrofono tamano={14} className="shrink-0 text-acento md:size-4" />
            <span>
              {[e.programa?.nombre ?? 'Visión FM 96.5', fechaDia(e.fecha)].join(' · ')}
            </span>
          </span>
          <span className="font-titulos text-base leading-[1.2] font-bold text-pretty group-hover:text-acento-hover group-active:text-acento md:text-[26px] md:leading-[1.15] md:font-extrabold lg:text-[28px]">
            {e.entrevistado}: {e.tema}
          </span>
        </span>
      </Link>
      <div className={`${rejillaDestacada} pointer-events-none col-start-1 row-start-1 border-transparent`}>
        <div className="relative aspect-[4/3]">
          <BotonEntrevista
            entrevista={e}
            tamano={20}
            className="pointer-events-auto absolute right-[5px] bottom-[5px] flex size-10 items-center justify-center rounded-full border-2 border-tinta bg-blanco text-tinta shadow-[0_1px_3px_rgba(0,0,0,0.25)] hover:bg-tinta hover:text-blanco md:size-12"
          />
        </div>
      </div>
      <MarcaSonando id={e.id} />
    </div>
  )
}
