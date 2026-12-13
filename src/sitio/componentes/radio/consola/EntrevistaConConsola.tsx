import Link from 'next/link'
import type { CSSProperties } from 'react'

import type { Imagen, TarjetaEntrevista } from '../../../datos/formas'
import { fechaCompleta, fechaDia, hoyEnMontevideo } from '../../../lib/fecha'
import { reloj } from '../../../lib/formato'
import { AvisoDelAudio, CompartirEntrevista } from './Acciones'
import { Consola } from './Consola'
import { CONSOLA } from './geometria'

// La entrevista con la consola, en web (desde 1024 px; el celular y la tablet siguen con el bloque oscuro).
// Diseño aprobado el 13/12/2026: la sección de 1240×460 con la foto del programa desenfocada detrás de
// una tarjeta de vidrio y la consola a la derecha, que sobresale 24 px arriba, a la derecha y abajo. Las
// medidas son las del diseño en px por --e, que vale 1 px desde 1240 de ancho y achica todo junto en
// pantallas más angostas (letras con un mínimo, para que se lean).

const NARANJA = '#F9530A'
const TINTA = '#13161D'
/** Px del diseño, que se achican con el ancho de la sección. */
const e = (px: number) => `calc(${px} * var(--e))`
/** Igual, pero sin bajar de un mínimo: las letras. */
const letra = (px: number, minimo: number) => `max(${minimo}px, ${e(px)})`

// Dónde va la consola: el dibujo mide 508 px de alto (460 más 24 arriba y 24 abajo) y su borde derecho
// queda 24 px afuera de la sección. La caja de las capas es un poco más grande, por las sombras.
const { caja, dibujo, escala } = CONSOLA
const consola = {
  ancho: caja.ancho * escala,
  alto: caja.alto * escala,
  derecha: 24 + (caja.x + caja.ancho - dibujo.x - dibujo.ancho) * escala,
  arriba: (dibujo.alto / 2 + (dibujo.y - caja.y)) * escala,
}

/** La foto del fondo va desenfocada: con la versión de 640 px alcanza. */
const fondoDe = (imagen: Imagen) => imagen.tamanos.find((t) => t.ancho >= 640)?.url ?? imagen.url

/** "3 de setiembre", o con el año si no es de este año. */
function fechaDeEntrevista(iso: string) {
  const mismoAnio = hoyEnMontevideo(new Date(iso)).slice(0, 4) === hoyEnMontevideo().slice(0, 4)
  return mismoAnio ? fechaDia(iso) : fechaCompleta(iso)
}

export function EntrevistaConConsola({
  entrevista: en,
  enPagina,
  className = '',
}: {
  entrevista: TarjetaEntrevista
  enPagina: boolean
  className?: string
}) {
  const Titulo = enPagina ? 'h1' : 'h2'
  const titulo = `${en.entrevistado}: ${en.tema}`
  const programa = en.programa
  // S3: la foto del programa; sin foto, la imagen de la radio (el Anglo). El color del Anglo se levanta
  // como en el diseño; una foto ya trae su color y se levanta apenas, para que no se pase de rojo
  const foto = programa?.foto
  const fondo: CSSProperties = foto
    ? {
        backgroundImage: `url(${fondoDe(foto)})`,
        backgroundPosition: '50% 30%',
        backgroundSize: 'cover',
        filter: `blur(${e(7)}) saturate(1.2) contrast(1.05)`,
      }
    : {
        backgroundImage: 'url(/radio/fondo-entrevista.webp)',
        backgroundPosition: '44% 30%',
        backgroundSize: '135%',
        filter: `blur(${e(7)}) saturate(1.8) contrast(1.25)`,
      }
  const fundido = (desde: number, hasta: number) =>
    `linear-gradient(90deg, #000 0, #000 ${e(desde)}, transparent ${e(hasta)})`
  const encabezado = (
    <>
      {en.entrevistado}:{' '}
      <em className="block italic" style={{ color: NARANJA, letterSpacing: '-0.005em' }}>
        {en.tema}
      </em>
    </>
  )

  return (
    <div className={`@container ${className}`}>
      {/* --e: 1 px desde 1240 de ancho. Con menos de 1320 de pantalla no queda lugar a la derecha para lo que
          sobresale la consola: todo se achica un poco y la consola termina en el borde del contenido */}
      <article
        className="relative font-[family-name:var(--fuente-entrevista)] [--e:min(1px,100cqw/1240)] max-[1319px]:mr-[calc(24*var(--e))] max-[1319px]:[--e:min(1px,100cqw/1264)]"
        style={{ marginBlock: e(24) }}
      >
        {/* S2: la sección */}
        <div
          className="relative isolate flex items-center overflow-hidden"
          style={{
            minHeight: e(460),
            padding: `${e(48)} 0 ${e(48)} ${e(48)}`,
            borderRadius: e(24),
            background: '#EFE9E1',
            boxShadow: `0 1px 0 rgba(255,255,255,.7) inset, 0 ${e(30)} ${e(60)} ${e(-40)} rgba(70,45,25,.35)`,
          }}
        >
          {/* S3 y S4: la foto desenfocada, que se funde hacia la consola */}
          <div
            aria-hidden
            className="absolute -z-10 bg-no-repeat"
            style={{
              ...fondo,
              left: e(-40),
              top: e(-40),
              bottom: e(-40),
              width: e(980),
              maskImage: fundido(700, 940),
              WebkitMaskImage: fundido(700, 940),
            }}
          />
          <div
            aria-hidden
            className="absolute inset-0 -z-10 mix-blend-multiply"
            style={{
              background: '#E9D9C6',
              maskImage: fundido(660, 900),
              WebkitMaskImage: fundido(660, 900),
            }}
          />

          {/* T1: la tarjeta de vidrio */}
          <div
            className="flex flex-col justify-center border border-blanco/80"
            style={{
              width: e(560),
              // 332 desde que Compartir va en el renglón de la fecha (13/12/2026); eran 364. Abajo 34: en
              // el diseño el borde de 1 px va dentro de la altura
              minHeight: e(332),
              padding: `${e(36)} ${e(36)} ${e(34)}`,
              borderRadius: e(16),
              background: 'rgba(252,250,247,.74)',
              backdropFilter: `blur(${e(18)}) saturate(1.25)`,
              WebkitBackdropFilter: `blur(${e(18)}) saturate(1.25)`,
              boxShadow: `0 1px 0 rgba(255,255,255,.9) inset, 0 ${e(22)} ${e(44)} ${e(-24)} rgba(60,38,20,.30), 0 ${e(2)} ${e(8)} rgba(60,38,20,.05)`,
            }}
          >
            {/* T2, T3 y T4: el programa */}
            <span
              className="inline-flex max-w-full items-center self-start rounded-full border border-[rgba(19,22,29,.07)] bg-blanco/88 font-semibold"
              style={{
                height: letra(32, 28),
                gap: e(9),
                padding: `0 ${e(14)} 0 ${e(4)}`,
                fontSize: letra(13.5, 12.5),
                color: TINTA,
                letterSpacing: '0.005em',
              }}
            >
              <Insignia programa={programa} />
              <span className="truncate">{programa?.nombre ?? 'Visión 96.5 FM'}</span>
            </span>

            {/* T5 y T6: el título, en dos renglones */}
            <Titulo
              className="m-0 font-[family-name:var(--fuente-entrevista-titulo)] leading-[1.2] font-bold"
              style={{
                marginTop: e(20),
                fontSize: letra(40, 30),
                color: TINTA,
                letterSpacing: '-0.012em',
              }}
            >
              {enPagina ? (
                encabezado
              ) : (
                <Link
                  href={`/radio/entrevistas/${en.slug}`}
                  className="no-underline decoration-[#F9530A]/45 decoration-2 underline-offset-[6px] hover:underline"
                >
                  {encabezado}
                </Link>
              )}
            </Titulo>

            {/* T7: la bajada */}
            {en.resumen && (
              <p
                className={`m-0 text-[#4B4640] ${enPagina ? '' : 'line-clamp-3'}`}
                style={{ marginTop: e(16), fontSize: letra(17, 15), lineHeight: 26 / 17 }}
              >
                {en.resumen}
              </p>
            )}

            {/* T8 y T9: micrófono, fecha y duración; T10, Compartir, en el mismo renglón a la derecha */}
            <div
              className="flex items-center justify-between font-medium text-[#3B3631]"
              style={{ marginTop: e(24), gap: e(16), fontSize: letra(14, 13), lineHeight: 20 / 14 }}
            >
              <p className="m-0 flex items-center" style={{ gap: e(8) }}>
                <IconoMicrofono />
                <span>
                  {fechaDeEntrevista(en.fecha)}
                  {en.duracion ? (
                    <>
                      {' '}
                      <span aria-hidden className="mx-px text-[#B9B1A8]">
                        ·
                      </span>{' '}
                      {reloj(en.duracion)}
                    </>
                  ) : null}
                </span>
              </p>
              <CompartirEntrevista titulo={titulo} ruta={`/radio/entrevistas/${en.slug}`} />
            </div>

            {en.audio ? (
              <AvisoDelAudio id={en.id} />
            ) : (
              <p
                className="m-0 text-[#6F6760]"
                style={{ marginTop: e(14), fontSize: letra(14, 13) }}
              >
                El audio de esta entrevista todavía no está disponible.
              </p>
            )}
          </div>
        </div>

        <Consola
          entrevista={{
            id: en.id,
            titulo,
            entrevistado: en.entrevistado,
            slug: en.slug,
            programa: programa?.nombre,
            imagen: foto ? (foto.tamanos[0]?.url ?? foto.url) : undefined,
            audio: en.audio,
            duracion: en.duracion,
          }}
          className="absolute"
          style={{
            right: e(-consola.derecha),
            top: `calc(50% - ${e(consola.arriba)})`,
            width: e(consola.ancho),
            height: e(consola.alto),
          }}
        />
      </article>
    </div>
  )
}

/** T3: el logo del programa en un círculo; sin logo, su foto; sin foto, la inicial del nombre. */
function Insignia({ programa }: { programa: TarjetaEntrevista['programa'] }) {
  const tamano = { width: letra(24, 21), height: letra(24, 21) }
  const imagen = programa?.logo ?? programa?.foto
  if (imagen) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- las versiones ya las genera Payload al subir
      <img
        src={imagen.tamanos[0]?.url ?? imagen.url}
        alt=""
        loading="lazy"
        className="shrink-0 rounded-full bg-[#E9E3DA] object-cover"
        style={tamano}
      />
    )
  }
  if (!programa) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- el ícono de la radio, en SVG
      <img
        src="/marca/icono.svg"
        alt=""
        loading="lazy"
        className="shrink-0 rounded-full"
        style={tamano}
      />
    )
  }
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full font-[family-name:var(--fuente-entrevista-titulo)] font-bold text-blanco italic"
      style={{
        ...tamano,
        background: `radial-gradient(circle at 35% 30%, #3A2A22, ${TINTA} 70%)`,
        fontSize: letra(15, 13),
      }}
    >
      <span style={{ transform: 'translate(-0.5px, 0.5px)' }}>
        {programa.nombre.trim().charAt(0).toUpperCase()}
      </span>
    </span>
  )
}

/** T8: el micrófono naranja del diseño. */
function IconoMicrofono() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      fill="none"
      stroke={NARANJA}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
      style={{ width: letra(16, 15), height: letra(16, 15) }}
    >
      <rect x="9" y="2.5" width="6" height="12" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.5 21.5h7" />
    </svg>
  )
}
