import Link from 'next/link'

import type { TarjetaNota as Nota } from '../../datos/formas'
import { fechaCorta, fechaDia } from '../../lib/fecha'
import { Foto } from './Foto'

const Seccion = ({ nota, chica }: { nota: Nota; chica?: boolean }) =>
  nota.seccion ? (
    <span
      className={`font-extrabold tracking-[0.1em] text-acento uppercase ${chica ? 'text-[10px] md:max-lg:text-xs lg:text-xs' : 'text-[11px] md:max-lg:text-[13px] lg:text-[13px]'}`}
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

/**
 * Nota destacada: foto grande arriba, sección, titular y fecha. En el celular, foto 2:1 y titular de 26 px en
 * negrita 700, que las chicas van en 600 (comparador de la destacada, 9/12/2026).
 */
export function NotaDestacada({ nota, prioridad }: { nota: Nota; prioridad?: boolean }) {
  return (
    <article className="lg:row-span-4 lg:grid lg:grid-rows-subgrid">
      <Link href={nota.href} className={`${enlaceNota} flex flex-col gap-2.5 lg:contents`}>
        <Foto
          imagen={nota.foto}
          sizes="(min-width: 1024px) 600px, 100vw"
          prioridad={prioridad}
          className={`${fotoNota} aspect-[2/1] h-auto w-full lg:row-span-3 lg:aspect-auto lg:h-full lg:min-h-0`}
        />
        <span className="flex flex-col gap-[5px] lg:h-full lg:gap-2.5 lg:pt-2.5">
          <Seccion nota={nota} />
          <h3
            className={`${tituloNota} m-0 font-titulos text-[26px] leading-[1.12] font-bold tracking-[-0.015em] md:max-lg:text-[34px] md:max-lg:leading-[1.1] lg:text-4xl lg:leading-[1.08] lg:tracking-normal`}
          >
            {nota.titulo}
          </h3>
          {nota.bajada && (
            <p className="m-0 hidden text-[21px] leading-normal text-texto-2 md:max-lg:block">{nota.bajada}</p>
          )}
          {nota.fecha && (
            <span className="mt-[3px] text-xs text-meta md:max-lg:text-[14px] lg:mt-auto lg:text-[14px]">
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
    <article className="border-b border-linea py-3.5 last:border-b-0 last:pb-1 md:border-0 md:py-0 md:last:pb-0 lg:row-span-2 lg:grid lg:grid-rows-subgrid">
      <Link
        href={nota.href}
        className={`${enlaceNota} grid grid-cols-[minmax(0,1fr)_136px] gap-[6px] md:flex md:flex-col-reverse md:justify-end md:gap-2.5 lg:contents`}
      >
        <span className="flex min-w-0 flex-col justify-between gap-1.5 md:justify-start md:gap-2 lg:row-start-2 lg:h-full lg:justify-between lg:gap-2.5 lg:pt-2.5">
          <span className="flex flex-col gap-[5px] lg:gap-2.5">
            <Seccion nota={nota} chica />
            <h3
              className={`${tituloNota} m-0 font-titulos text-[16px] leading-[1.25] font-semibold text-pretty md:text-[20px] md:leading-[1.2]`}
            >
              {nota.titulo}
            </h3>
            {nota.bajada && (
              <p className="m-0 hidden text-[15px] leading-normal text-texto-2 md:max-lg:line-clamp-2">{nota.bajada}</p>
            )}
          </span>
          {nota.fecha && <span className="text-[11px] text-meta md:text-[13px]">{fechaCorta(nota.fecha)}</span>}
        </span>
        <span className="relative block min-h-[96px] md:static md:min-h-0 lg:row-start-1">
          <Foto
            imagen={nota.foto}
            sizes="(min-width: 1024px) 280px, (min-width: 768px) 360px, 136px"
            className={`${fotoNota} absolute inset-0 h-full w-full md:static md:aspect-[16/9] md:h-auto lg:aspect-auto lg:h-40`}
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
  // En el celular es la misma nota chica del Inicio (11/12/2026): un solo enlace con el texto a la izquierda y la
  // foto de 136 px a la derecha, tan alta como el texto (96 px como mínimo), con la fecha a ras del borde de abajo
  return (
    <article className="border-b border-linea py-3.5 last:border-b-0 last:pb-1 md:border-0 md:py-0 md:last:pb-0">
      <Link
        href={nota.href}
        className={`${enlaceNota} grid grid-cols-[minmax(0,1fr)_136px] gap-[6px] md:flex md:flex-col-reverse md:justify-end md:gap-2`}
      >
        <span className="flex min-w-0 flex-col justify-between gap-1.5 md:justify-start md:gap-2">
          <span className="flex flex-col gap-[5px] md:gap-2">
            <Seccion nota={nota} chica />
            <h3
              className={`${tituloNota} m-0 font-titulos text-[16px] leading-[1.25] font-semibold text-pretty md:text-xl md:leading-[1.2]`}
            >
              {nota.titulo}
            </h3>
            {nota.bajada && (
              <p className="m-0 hidden text-[15px] leading-normal text-texto-2 md:line-clamp-2">{nota.bajada}</p>
            )}
          </span>
          {nota.fecha && <span className="text-[11px] text-meta md:text-[13px]">{fechaCorta(nota.fecha)}</span>}
        </span>
        <span className="relative block min-h-[96px] md:static md:mb-1.5 md:min-h-0">
          <Foto
            imagen={nota.foto}
            sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 136px"
            className={`${fotoNota} absolute inset-0 h-full w-full md:static md:aspect-[16/9] md:h-auto`}
          />
        </span>
      </Link>
    </article>
  )
}

/** "Seguí leyendo" al pie de cada nota: en el celular, la foto 4:3 de 128 × 96 a la derecha. */
export function NotaRelacionada({ nota }: { nota: Nota }) {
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
