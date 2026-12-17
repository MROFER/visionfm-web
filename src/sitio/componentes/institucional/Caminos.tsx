import Link from 'next/link'

import { BotonEnVivo } from '../reproductor/BotonEnVivo'

const sombra = 'shadow-[0_2px_6px_rgb(1_16_35/0.05),0_8px_20px_rgb(1_16_35/0.05)]'

const ENLACES = [
  {
    area: 'Equipo',
    titulo: 'Conocé al equipo',
    texto: 'Las voces y las personas que hacen Visión todos los días.',
    accion: 'Ver el equipo',
    href: '/institucional/equipo',
  },
  {
    area: 'Ser parte',
    titulo: 'Sumate a Visión',
    texto: 'Buscamos voces, ideas y manos para hacer radio, noticias y cine en Fray Bentos.',
    accion: 'Quiero sumarme',
    href: '/institucional/sumarse',
  },
] as const

/**
 * El cierre de Quiénes somos (17/12/2026): tres caminos para seguir después de la historia. El primero es
 * oscuro y pone la radio en vivo sin salir de la página; los otros dos llevan a Equipo y a Ser parte. En web
 * van de a tres; en el celular, uno debajo del otro.
 */
export function Caminos() {
  return (
    <section aria-labelledby="titulo-caminos" className="flex flex-col gap-4 md:gap-6">
      <h2
        id="titulo-caminos"
        className="m-0 font-titulos text-2xl leading-tight font-bold md:text-[28px]"
      >
        Seguí conociendo Visión
      </h2>
      <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-3 md:gap-6">
        <li className="flex flex-col justify-between gap-6 rounded-[14px] bg-tinta p-6 text-blanco md:p-7">
          <span className="flex flex-col gap-1.5">
            <span className="text-[11px] font-extrabold tracking-[0.12em] text-vivo-claro uppercase">
              96.5 FM
            </span>
            <h3 className="m-0 font-titulos text-xl leading-tight font-bold md:text-2xl">
              Escuchá en vivo
            </h3>
            <span className="text-[15px] leading-[1.55] text-blanco/75">
              La radio de Fray Bentos, estés donde estés.
            </span>
          </span>
          <span className="flex flex-col md:self-start">
            <BotonEnVivo variante="inicio" />
          </span>
        </li>
        {ENLACES.map((e) => (
          <li key={e.href} className="flex">
            <Link
              href={e.href}
              className={`group flex flex-1 flex-col justify-between gap-6 rounded-[14px] border border-linea bg-blanco p-6 text-tinta no-underline transition-[translate,box-shadow] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 hover:shadow-[0_4px_10px_rgb(1_16_35/0.08),0_14px_30px_rgb(1_16_35/0.1)] motion-reduce:hover:translate-y-0 md:p-7 ${sombra}`}
            >
              <span className="flex flex-col gap-1.5">
                <span className="text-[11px] font-extrabold tracking-[0.12em] text-acento uppercase">
                  {e.area}
                </span>
                <h3 className="m-0 font-titulos text-xl leading-tight font-bold md:text-2xl">
                  {e.titulo}
                </h3>
                <span className="text-[15px] leading-[1.55] text-meta">{e.texto}</span>
              </span>
              <span className="flex items-center gap-1.5 text-sm font-bold">
                {e.accion}
                <span
                  aria-hidden
                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                >
                  →
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
