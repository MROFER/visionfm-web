import Link from 'next/link'

import { fotoEnPantalla, type Imagen, type TarjetaEntrevista } from '../../datos/formas'
import { fechaDia } from '../../lib/fecha'
import { duracionAudio } from '../../lib/formato'
import { Foto } from '../ui/Foto'
import { BotonEntrevista } from './BotonEntrevista'
import { AvisoDelAudio, CompartirEntrevista } from './consola/Acciones'

const enlace = (e: TarjetaEntrevista) => `/radio/entrevistas/${e.slug}`

/** La foto del fondo va desenfocada: con la versión de 640 px alcanza. */
const fondoDe = (imagen: Imagen) => imagen.tamanos.find((t) => t.ancho >= 640)?.url ?? imagen.url

/**
 * El encabezado de la página de cada entrevista (14/12/2026). No tiene reproductor: el reproductor es la
 * barra de abajo, así nunca hay dos en pantalla, ni de la misma entrevista ni de dos distintas.
 *
 * Una tarjeta con el título primero, todo parejo, y abajo la firma (foto del programa, nombre, fecha y
 * duración) con el play blanco de las miniaturas. En el celular y la tablet es blanca, con borde fino; en
 * web, desde 1024 px, es de vidrio sobre la foto del programa desenfocada y suma Compartir.
 */
export function EntrevistaDestacada({
  entrevista: e,
  enPagina = false,
}: {
  entrevista: TarjetaEntrevista
  enPagina?: boolean
}) {
  const Titulo = enPagina ? 'h1' : 'h2'
  const titulo = `${e.entrevistado}: ${e.tema}`
  const foto = fotoEnPantalla(e)
  const fondo = e.programa?.foto ? fondoDe(e.programa.foto) : '/radio/fondo-entrevista.webp'
  return (
    <div
      id={enPagina ? undefined : e.slug}
      className="scroll-mt-4 lg:relative lg:isolate lg:overflow-hidden lg:rounded-[16px] lg:p-7 lg:shadow-[0_30px_60px_-40px_rgba(70,45,25,0.35)]"
    >
      {/* Web: la foto del programa desenfocada, detrás del vidrio */}
      <div
        aria-hidden
        className="absolute -inset-8 -z-10 hidden bg-cover bg-[50%_30%] blur-[7px] saturate-[1.2] contrast-[1.05] lg:block"
        style={{ backgroundImage: `url(${fondo})` }}
      />
      <article className="flex flex-col gap-4 rounded-[6px] border border-linea bg-blanco px-3.5 pt-4 pb-3.5 [--e:1px] md:gap-5 md:p-6 lg:gap-6 lg:rounded-[12px] lg:border-blanco/70 lg:bg-[rgba(252,250,247,0.74)] lg:p-8 lg:shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_22px_44px_-24px_rgba(60,38,20,0.3)] lg:backdrop-blur-[18px] lg:backdrop-saturate-[1.25]">
        <Titulo className="m-0 font-[family-name:var(--fuente-entrevista-titulo)] text-[26px] leading-[1.12] font-bold tracking-[-0.012em] text-pretty md:text-[36px] md:leading-[1.1] lg:text-[40px] lg:leading-[1.15]">
          {enPagina ? (
            titulo
          ) : (
            <Link href={enlace(e)} className="no-underline hover:text-acento-hover">
              {titulo}
            </Link>
          )}
        </Titulo>
        <div className="flex items-center gap-2.5 lg:gap-3">
          {foto && (
            <Foto
              imagen={foto}
              sizes="48px"
              prioridad
              className="size-10 shrink-0 overflow-hidden rounded-full shadow-[0_0_0_2px_var(--color-blanco),0_0_0_3px_rgba(19,22,29,0.08)] lg:size-12"
            />
          )}
          <span className="flex min-w-0 flex-1 flex-col text-[13px] leading-[1.35] text-meta lg:text-sm">
            {e.programa && <span className="font-semibold text-tinta">{e.programa.nombre}</span>}
            <span>{[fechaDia(e.fecha), e.duracion && duracionAudio(e.duracion)].filter(Boolean).join(' · ')}</span>
          </span>
          <span className="mr-2 hidden text-sm lg:inline-flex">
            <CompartirEntrevista titulo={titulo} ruta={enlace(e)} />
          </span>
          <BotonEntrevista
            entrevista={e}
            tamano={18}
            className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-tinta bg-blanco text-tinta shadow-[0_1px_3px_rgba(0,0,0,0.25)] hover:bg-tinta hover:text-blanco aria-pressed:bg-tinta aria-pressed:text-blanco lg:size-14"
          />
        </div>
        {e.audio ? (
          <AvisoDelAudio id={e.id} />
        ) : (
          <p className="m-0 text-[13px] text-meta">El audio de esta entrevista todavía no está disponible.</p>
        )}
      </article>
    </div>
  )
}
