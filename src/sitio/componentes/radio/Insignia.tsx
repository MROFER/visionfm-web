import { useId } from 'react'

export type TipoInsignia = 'genero' | 'excelencia'

type Datos = { leyenda: string; fondo: string }

/**
 * Las dos insignias de Programación (boceto del 19/12/2026), tomadas del sitio original: un disco con la
 * leyenda dando la vuelta y un ícono que cuenta la idea a simple vista. Perspectiva de género, en violeta (el color del 8M): dos notas
 * iguales, una llena y otra con el borde, por la paridad. Excelencia, diversidad y calidad: una estrella armada
 * con piezas de distinto color.
 */
export const INSIGNIAS: Record<TipoInsignia, Datos & { titulo: string; corto: string }> = {
  genero: {
    titulo: 'Música con perspectiva de género',
    corto: 'Perspectiva de género',
    leyenda: 'Música con perspectiva de género · ',
    fondo: '#6a2c91',
  },
  excelencia: {
    titulo: 'Excelencia, diversidad y calidad',
    corto: 'Excelencia y calidad',
    leyenda: 'Excelencia, diversidad y calidad · ',
    fondo: '#13161d',
  },
}

/** Una pieza de la estrella: del centro a la punta, con los dos lados a 36° de la punta. */
function pieza(angulo: number) {
  const punto = (r: number, a: number) => {
    const rad = ((a - 90) * Math.PI) / 180
    return `${(50 + r * Math.cos(rad)).toFixed(2)},${(50 + r * Math.sin(rad)).toFixed(2)}`
  }
  return `M50,50 L${punto(6.5, angulo - 36)} L${punto(16, angulo)} L${punto(6.5, angulo + 36)} Z`
}

const COLORES_ESTRELLA = ['#13161d', '#c03a0b', '#9ea3ae', '#ff7a45', '#3b3f48']

function Icono({ tipo, color }: { tipo: TipoInsignia; color: string }) {
  if (tipo === 'excelencia') {
    return (
      <g>
        {COLORES_ESTRELLA.map((c, i) => (
          <path key={c} d={pieza(i * 72)} fill={c} />
        ))}
      </g>
    )
  }
  // Dos notas iguales: la primera llena, la segunda con el borde
  return (
    <g fill={color} stroke={color}>
      <ellipse cx="42.6" cy="57.2" rx="4.6" ry="3.6" transform="rotate(-22 42.6 57.2)" stroke="none" />
      <path d="M46.6 56 V40.5 q0.4 4.5 5 6.2" fill="none" strokeWidth="1.9" strokeLinecap="round" />
      <ellipse cx="56.2" cy="57.2" rx="3.7" ry="2.7" transform="rotate(-22 56.2 57.2)" fill="none" strokeWidth="1.9" />
      <path d="M60.2 56 V40.5 q0.4 4.5 5 6.2" fill="none" strokeWidth="1.9" strokeLinecap="round" />
    </g>
  )
}

export function Insignia({
  tipo,
  className,
  fondo,
}: {
  tipo: TipoInsignia
  className?: string
  /** Para probar otro color sin tocar el de la insignia. */
  fondo?: string
}) {
  const id = useId().replace(/:/g, '')
  const datos = INSIGNIAS[tipo]
  const color = fondo ?? datos.fondo
  return (
    <svg viewBox="0 0 100 100" role="img" aria-label={datos.titulo} className={className}>
      <circle cx="50" cy="50" r="49" fill={color} />
      <circle cx="50" cy="50" r="45.5" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="0.7" strokeDasharray="1.6 1.6" />
      {/* Empieza abajo a la izquierda y da la vuelta en el sentido del reloj */}
      <path id={`vuelta-${id}`} d="M50,86 A36,36 0 1,1 50,14 A36,36 0 1,1 50,86" fill="none" transform="rotate(40 50 50)" />
      <text fill="#fff" fontSize="8.6" fontWeight="800" fontFamily="var(--font-titulos), sans-serif" letterSpacing="0.6">
        <textPath href={`#vuelta-${id}`} textLength="224" lengthAdjust="spacing">
          {datos.leyenda.toUpperCase()}
        </textPath>
      </text>
      <circle cx="50" cy="50" r="24" fill="#fff" />
      <Icono tipo={tipo} color={color} />
    </svg>
  )
}
