import Link from 'next/link'

import type { TarjetaNota as Nota } from '../../datos/formas'
import { fechaCorta, fechaDia } from '../../lib/fecha'
import { Foto } from './Foto'
import { IconoCalendarioFino } from './iconos'

const Seccion = ({ nota, chica }: { nota: Nota; chica?: boolean }) =>
  nota.seccion ? (
    <span
      className={`font-extrabold tracking-[0.1em] text-acento uppercase ${chica ? 'text-[10px] lg:text-[11px]' : 'text-[11px] lg:text-xs'}`}
    >
      {nota.seccion.nombre}
    </span>
  ) : null

/**
 * Toda la nota es un solo enlace, del tamaño justo de la foto y el texto: en el celular el toque marca las
 * dos cosas juntas (el titular en naranja y la foto un poco más clara), y lo que queda entre una nota y la
 * otra no abre nada (boceto del Inicio, 8/12/2026).
 */
const enlaceNota = 'group block no-underline [-webkit-tap-highlight-color:transparent]'
const tituloNota = 'group-hover:text-acento-hover group-active:text-acento'
const fotoNota = 'transition-opacity duration-150 group-active:opacity-85'

/** Nota destacada: foto grande arriba, sección, titular y fecha. */
export function NotaDestacada({ nota, prioridad }: { nota: Nota; prioridad?: boolean }) {
  return (
    <article className="lg:flex lg:flex-col">
      <Link href={nota.href} className={`${enlaceNota} flex flex-col gap-2.5 lg:flex-1 lg:gap-3`}>
        <Foto
          imagen={nota.foto}
          sizes="(min-width: 1024px) 600px, 100vw"
          prioridad={prioridad}
          className={`${fotoNota} aspect-[21/9] h-auto w-full rounded-[4px] lg:aspect-auto lg:min-h-80 lg:flex-1 lg:rounded-none`}
        />
        <span className="mt-0.5 flex flex-col gap-[5px] lg:mt-0 lg:gap-3">
          <Seccion nota={nota} />
          <h3
            className={`${tituloNota} m-0 font-titulos text-2xl leading-[1.15] font-extrabold tracking-[-0.015em] lg:text-4xl lg:leading-[1.08] lg:font-bold lg:tracking-normal`}
          >
            {nota.titulo}
          </h3>
          {nota.fecha && (
            <span className="mt-[3px] flex items-center gap-1 text-[11px] text-meta lg:mt-0 lg:text-[13px]">
              <IconoCalendarioFino className="lg:hidden" />
              {fechaDia(nota.fecha)}
            </span>
          )}
        </span>
      </Link>
    </article>
  )
}

/**
 * Nota chica. En web, foto arriba. En el celular, fila con el texto a la izquierda y la foto a la derecha,
 * de 136 px de ancho y tan alta como el texto (96 px como mínimo), así la fecha queda a ras del borde de
 * abajo de la foto. Medidas elegidas en el comparador de noticias (9/12/2026).
 */
export function NotaChica({ nota }: { nota: Nota }) {
  return (
    <article className="border-b border-linea py-3.5 last:border-b-0 last:pb-1 lg:border-0 lg:py-0 lg:last:pb-0">
      <Link
        href={nota.href}
        className={`${enlaceNota} grid grid-cols-[minmax(0,1fr)_136px] gap-[6px] lg:flex lg:flex-col-reverse lg:justify-end lg:gap-2.5`}
      >
        <span className="flex min-w-0 flex-col justify-between gap-1.5 lg:justify-start lg:gap-2.5">
          <span className="flex flex-col gap-[5px] lg:gap-2.5">
            <Seccion nota={nota} chica />
            <h3
              className={`${tituloNota} m-0 font-titulos text-[16px] leading-[1.25] font-bold text-pretty lg:text-[22px] lg:leading-[1.2] lg:font-semibold`}
            >
              {nota.titulo}
            </h3>
          </span>
          {nota.fecha && <span className="text-[11px] text-meta lg:text-[13px]">{fechaCorta(nota.fecha)}</span>}
        </span>
        <span className="relative block min-h-[96px] lg:static lg:min-h-0">
          <Foto
            imagen={nota.foto}
            sizes="(min-width: 1024px) 280px, 136px"
            className={`${fotoNota} absolute inset-0 h-full w-full rounded-[2px] lg:static lg:h-40 lg:rounded-none`}
          />
        </span>
      </Link>
    </article>
  )
}

/**
 * Nota del archivo de Noticias. En web, como en los diarios: la foto grande arriba y, debajo, la sección,
 * el titular y las primeras líneas de la bajada, de a tres por fila. En el celular, fila con la foto
 * chica a la derecha, para que la destacada siga mandando y la lista no se haga eterna: 128×96 (4:3), que
 * recorta menos la foto de web que el cuadrado de antes sin hacer más alta la fila.
 */
export function NotaTarjeta({ nota }: { nota: Nota }) {
  return (
    <article className="flex gap-3.5 border-b border-linea py-4 md:flex-col md:gap-2 md:border-0 md:py-0">
      <Link
        href={nota.href}
        aria-hidden
        tabIndex={-1}
        className="order-last block shrink-0 md:order-first md:mb-1.5"
      >
        <Foto
          imagen={nota.foto}
          sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 128px"
          className="h-24 w-32 md:aspect-[16/9] md:h-auto md:w-full"
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 md:gap-2">
        <Seccion nota={nota} chica />
        <h3 className="m-0 font-titulos text-[19px] leading-[1.22] font-semibold md:text-xl md:leading-[1.2]">
          <Link href={nota.href} className="no-underline hover:text-acento-hover">
            {nota.titulo}
          </Link>
        </h3>
        {nota.bajada && (
          <p className="m-0 hidden text-[15px] leading-normal text-texto-2 md:line-clamp-2">
            {nota.bajada}
          </p>
        )}
        {nota.fecha && (
          <span className="text-xs text-meta md:text-[13px]">{fechaCorta(nota.fecha)}</span>
        )}
      </div>
    </article>
  )
}
