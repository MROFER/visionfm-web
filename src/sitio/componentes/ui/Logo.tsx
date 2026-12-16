import { useId } from 'react'

import { FM, V, VISION } from '../../marca'

/**
 * El logo de la radio en trazos: "FM 96.5" debajo de "Visión", terminando en el borde de la N. `tamano` es
 * la altura de la letra de "Visión": 34 en el celular y 40 en web, igual en el encabezado y en el pie.
 * Con `luz`, cada 4 segundos pasa una ola de luz ámbar por las letras, desde la esquina de arriba de la V
 * hacia la derecha. La luz es el relleno de una copia de las mismas letras, así que nunca pinta el fondo ni
 * los huecos. Con "reducir movimiento" no se muestra.
 */
export function LogoApilado({
  className,
  tamano = 34,
  colorFM = 'var(--color-acento)',
  luz = false,
}: {
  className?: string
  tamano?: number
  colorFM?: string
  luz?: boolean
}) {
  const escala = tamano / 44
  const id = useId()
  return (
    <svg
      viewBox="-1 11 125 47"
      width={Math.round(125 * escala)}
      height={Math.round(47 * escala)}
      role="img"
      aria-label="Visión FM 96.5"
      className={className}
    >
      <path fill="currentColor" d={VISION} />
      <path fill={colorFM} transform="translate(-72.2 13)" d={FM} />
      {luz && (
        <g className="motion-reduce:hidden" aria-hidden>
          <defs>
            <Ola id={`${id}v`} colores={['#ff7a1a', '#ffb02e']} desde={-30} dy={0} />
            {/* "FM 96.5" está corrido: la ola se corre igual para que siga la misma línea */}
            <Ola id={`${id}f`} colores={['#ff9a3c', '#ffc24a']} desde={42.2} dy={-13} />
          </defs>
          <path fill={`url(#${id}v)`} d={VISION} />
          <path fill={`url(#${id}f)`} transform="translate(-72.2 13)" d={FM} />
        </g>
      )}
    </svg>
  )
}

/** Una banda de luz en diagonal que cruza 190 unidades en 1,8 s y espera hasta completar 4 s. */
function Ola({ id, colores: [borde, centro], desde, dy }: { id: string; colores: [string, string]; desde: number; dy: number }) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={-15} y1={-6} x2={15} y2={6}>
      <stop offset={0.3} stopColor={borde} stopOpacity={0} />
      <stop offset={0.45} stopColor={borde} />
      <stop offset={0.5} stopColor={centro} />
      <stop offset={0.55} stopColor={borde} />
      <stop offset={0.7} stopColor={borde} stopOpacity={0} />
      <animateTransform
        attributeName="gradientTransform"
        type="translate"
        values={`${desde} ${dy};${desde + 190} ${dy};${desde + 190} ${dy}`}
        keyTimes="0;0.45;1"
        calcMode="spline"
        keySplines="0.45 0 0.55 1;0 0 1 1"
        dur="4s"
        repeatCount="indefinite"
      />
    </linearGradient>
  )
}

/**
 * El logo comprimido, del tamaño de un botón (44 px): la V y, al lado, "FM" con "96.5" debajo, los dos
 * del alto de la V. Lo usa el encabezado del celular mientras suena la radio.
 */
export function LogoCompacto({ className }: { className?: string }) {
  const texto = { fontFamily: 'var(--font-titulos)', fontWeight: 800 }
  return (
    <svg viewBox="0 0 44 44" width={44} height={44} aria-hidden className={className}>
      <path fill="currentColor" transform="translate(-1.75 6.11) scale(0.662)" d={V} />
      <text x="25.8" y="20.9" textLength="14.2" lengthAdjust="spacingAndGlyphs" fill="var(--color-acento)" style={{ ...texto, fontSize: 11 }}>
        FM
      </text>
      <text x="25.8" y="31" textLength="14.2" lengthAdjust="spacingAndGlyphs" fill="var(--color-acento)" style={{ ...texto, fontSize: 7.5 }}>
        96.5
      </text>
    </svg>
  )
}
