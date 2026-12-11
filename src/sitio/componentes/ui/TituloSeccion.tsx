import Link from 'next/link'

import { IconoFlecha } from './iconos'

/** Título de sección con la línea de 3 px abajo (design/LEEME.md, sección 4). */
export function TituloSeccion({
  titulo,
  kicker,
  nivel = 'h2',
  tamano = 'grande',
  id,
  bajada,
  limpioEnCelular = false,
  grandeEnTablet = false,
  children,
}: {
  titulo: React.ReactNode
  kicker?: string
  nivel?: 'h1' | 'h2'
  /** grande: 48 px en web y 34 en celular; enorme: 64 y 38 (Cinevisión del Inicio). */
  tamano?: 'grande' | 'enorme'
  id?: string
  /** Línea gris debajo del título, solo en el celular (Inicio). */
  bajada?: string
  /**
   * Inicio en el celular: sin el kicker, título de 34 px extra negrita, la bajada de 17 px debajo y una línea
   * fina gris abajo. En web queda como siempre.
   */
  limpioEnCelular?: boolean
  /** Noticias del Inicio en tablet: título de 50 px y bajada de 23 px (boceto del 9/12/2026). */
  grandeEnTablet?: boolean
  children?: React.ReactNode
}) {
  const Etiqueta = nivel
  const clasesTitulo = `m-0 font-titulos ${
    limpioEnCelular
      ? `text-[34px] leading-[1.02] font-extrabold tracking-[-0.025em] ${grandeEnTablet ? 'md:max-lg:text-[50px]' : ''} lg:leading-none lg:font-bold ${
          tamano === 'enorme' ? 'lg:text-[64px] lg:leading-[0.95] lg:tracking-[-0.02em]' : 'lg:text-5xl lg:tracking-normal'
        }`
      : `leading-none font-bold ${
          tamano === 'enorme'
            ? 'text-[38px] md:text-[64px] md:leading-[0.95] md:tracking-[-0.02em]'
            : 'text-[34px] md:text-5xl'
        }`
  }`
  const etiquetaArriba = kicker && (
    <span
      className={`text-[11px] font-extrabold tracking-[0.12em] text-acento uppercase md:text-xs ${limpioEnCelular ? 'hidden lg:inline' : ''}`}
    >
      {kicker}
    </span>
  )

  // Inicio en el celular: el título y lo que venga al lado ("Ver todas") en una fila, la bajada debajo a todo
  // el ancho y una línea fina gris que lo separa del contenido (comparador de títulos, 9/12/2026). En web, la
  // línea es de 1 px del color del texto (10/12/2026)
  if (limpioEnCelular)
    return (
      <div className="flex flex-col gap-2 border-b border-linea pb-[18px] lg:border-b lg:border-tinta lg:pb-3">
        {etiquetaArriba}
        <div className="flex items-end justify-between gap-3 lg:flex-wrap lg:gap-4">
          <Etiqueta id={id} className={clasesTitulo}>
            {titulo}
          </Etiqueta>
          {children}
        </div>
        {bajada && <p className={`m-0 text-[17px] leading-[1.45] text-texto-2 lg:hidden ${grandeEnTablet ? 'md:text-[23px] md:leading-[1.35]' : ''}`}>{bajada}</p>}
      </div>
    )

  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b-[3px] border-tinta pb-2 md:pb-3">
      <div className="flex flex-col gap-1 md:gap-2">
        {etiquetaArriba}
        <Etiqueta id={id} className={clasesTitulo}>
          {titulo}
        </Etiqueta>
      </div>
      {children}
    </div>
  )
}

/** Botón oscuro "Todas las noticias →" que acompaña a los títulos de sección. */
export function BotonOscuro({ href, children, className = '' }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={`etiqueta flex min-h-11 items-center justify-center gap-2 rounded-[3px] bg-tinta px-[18px] text-blanco no-underline hover:bg-acento ${className}`}
    >
      {children}
      <IconoFlecha />
    </Link>
  )
}
