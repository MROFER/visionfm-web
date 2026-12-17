import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { CabeceraInstitucional } from '@/sitio/componentes/institucional/CabeceraInstitucional'
import { Historia } from '@/sitio/componentes/institucional/Historia'
import { Foto } from '@/sitio/componentes/ui/Foto'
import { IconoFlecha } from '@/sitio/componentes/ui/iconos'
import { Migas } from '@/sitio/componentes/ui/Migas'
import { obtenerAjustes } from '@/sitio/datos'
import { type GrupoEquipo, obtenerEquipo, obtenerInstitucional } from '@/sitio/datos/institucional'
import { hoyEnMontevideo } from '@/sitio/lib/fecha'
import { iniciales } from '@/sitio/lib/iniciales'

export const metadata: Metadata = {
  title: 'Quiénes somos',
  description:
    'Visión FM 96.5: la radio, la redacción y Cinevisión en Fray Bentos, y nuestra historia.',
}

/** Las tres partes de Visión, con su página (17/12/2026). */
const PARTES = [
  {
    href: '/radio/programacion',
    kicker: 'FM 96.5',
    titulo: 'La radio',
    texto: 'En vivo todo el día, con programas, música y las voces de Fray Bentos.',
    enlace: 'Ver la programación',
  },
  {
    href: '/noticias',
    kicker: 'Redacción',
    titulo: 'Las noticias',
    texto: 'Lo que pasa en la ciudad y el departamento, contado por la redacción.',
    enlace: 'Leer las noticias',
  },
  {
    href: '/cinevision',
    kicker: 'En el mismo edificio',
    titulo: 'Cinevisión',
    texto: 'La sala de cine de Fray Bentos, con los estrenos de cada semana.',
    enlace: 'Ver la cartelera',
  },
]

// Quiénes somos (3/12/2026): el texto de la radio y la línea de tiempo de «Nuestra historia», en su propia
// página. Antes era la primera sección de Institucional.
export default async function QuienesSomos() {
  const [ajustes, inst, equipo] = await Promise.all([obtenerAjustes(), obtenerInstitucional(), obtenerEquipo()])
  // Boceto: los textos de las áreas todavía no están en el panel
  const areas = (inst as { areas?: { grupo: GrupoEquipo; titulo: string; texto: string }[] }).areas ?? []
  return (
    <main className="pb-10 md:pb-20">
      <Migas
        pasos={[{ nombre: 'Institucional', ruta: '/institucional' }, { nombre: 'Quiénes somos' }]}
      />
      <CabeceraInstitucional
        ajustes={ajustes}
        publicidad="institucional"
        miga="Quiénes somos"
        titulo="Quiénes somos"
        bajada={
          inst.quienesSomos ? (
            <RichText data={inst.quienesSomos} />
          ) : (
            <p>
              Visión FM 96.5 es la radio de Fray Bentos desde 2005. Hoy reúne la radio, una redacción de
              noticias locales y Cinevisión, el cine que funciona en el mismo edificio.
            </p>
          )
        }
      />
      <div className="contenedor flex flex-col gap-8 pt-7 md:gap-12 md:pt-12">
        <section aria-labelledby="titulo-hacemos">
          <h2 id="titulo-hacemos" className="m-0 mb-3 font-titulos text-2xl leading-tight font-bold md:mb-5 md:text-[28px]">
            Lo que hacemos
          </h2>
          <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-3 md:gap-5 lg:gap-6">
            {PARTES.map((p) => (
              <li key={p.href} className="flex">
                <Link
                  href={p.href}
                  className="group flex flex-1 flex-col gap-1.5 rounded-[12px] border border-linea bg-blanco p-4 text-tinta no-underline shadow-[0_2px_6px_rgb(1_16_35/0.05),0_8px_20px_rgb(1_16_35/0.05)] transition-[translate,box-shadow] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 hover:shadow-[0_4px_10px_rgb(1_16_35/0.08),0_14px_30px_rgb(1_16_35/0.1)] motion-reduce:hover:translate-y-0 md:gap-2 md:p-6"
                >
                  <span className="text-[11px] font-extrabold tracking-[0.12em] text-acento uppercase">{p.kicker}</span>
                  <span className="font-titulos text-xl leading-tight font-bold md:text-2xl">{p.titulo}</span>
                  <span className="text-[15px] leading-[1.5] text-texto-2">{p.texto}</span>
                  <span className="mt-auto flex items-center gap-2 pt-2 text-sm font-semibold md:pt-3">
                    {p.enlace}
                    <span className="inline-block transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none">
                      <IconoFlecha />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <Historia hitos={inst.hitos} anioActual={Number(hoyEnMontevideo().slice(0, 4))} />
        {areas.length > 0 && (
          <section aria-labelledby="titulo-trabajamos">
            <h2 id="titulo-trabajamos" className="m-0 mb-3 font-titulos text-2xl leading-tight font-bold md:mb-5 md:text-[28px]">
              Cómo trabajamos
            </h2>
            <div className="grid gap-3 md:grid-cols-2 md:gap-6">
              {areas.map((a) => (
                <article
                  key={a.grupo}
                  className="flex flex-col gap-3 rounded-[12px] border border-linea bg-blanco p-5 shadow-[0_2px_6px_rgb(1_16_35/0.05),0_8px_20px_rgb(1_16_35/0.05)] md:gap-4 md:p-7"
                >
                  <h3 className="m-0 font-titulos text-xl leading-tight font-bold md:text-2xl">{a.titulo}</h3>
                  <p className="m-0 text-[15px] leading-[1.6] text-texto-2 md:text-base">{a.texto}</p>
                  <ul className="m-0 mt-auto flex list-none flex-col gap-2 border-t border-linea p-0 pt-4">
                    {equipo[a.grupo].map((p) => (
                      <li key={p.id}>
                        <Link
                          href="/institucional/equipo"
                          className="group flex items-center gap-3 rounded-[10px] p-1 text-tinta no-underline hover:bg-suave"
                        >
                          <span className="relative size-11 shrink-0 overflow-hidden rounded-full bg-sin-foto">
                            <Foto
                              imagen={p.foto}
                              sizes="44px"
                              textoSinFoto={iniciales(p.nombre)}
                              className="absolute inset-0 size-full font-titulos text-sm! font-bold! text-meta/70"
                            />
                          </span>
                          <span className="flex min-w-0 flex-col">
                            <span className="text-[15px] font-bold">{p.nombre}</span>
                            <span className="text-[13px] text-meta">{p.rol}</span>
                          </span>
                          <span className="ml-auto text-meta transition-transform group-hover:translate-x-0.5 group-hover:text-acento">
                            <IconoFlecha />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
