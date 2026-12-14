/**
 * La marca de "estás acá" en todo el sitio (13/12/2026): la línea de acento baja en una curva honda en el
 * medio y vuelve a subir, como un pozo de gravedad (la "neon wave" de la referencia, al revés), y tira la
 * palabra para abajo. La misma forma en la navegación principal y en todas las pestañas.
 *
 * Va adentro del enlace o botón elegido, que tiene que ser `relative`. La palabra va en un span con
 * `PALABRA_EN_POZO`.
 */

/** La palabra elegida baja un poco, como si el pozo la tirara. */
export const PALABRA_EN_POZO = 'translate-y-1.5'

/**
 * Para la fila de pestañas, en lugar de `border-b border-linea`: la línea gris va 18 px más arriba del
 * borde, y ese lugar queda para la curva, que si no la cinta del celular (con scroll de costado) cortaría.
 * La cinta se mueve solo de costado: sin `overflow-y-hidden`, la curva la dejaba correr también para arriba
 * y para abajo.
 */
export const FILA_CON_POZO =
  '-mb-[18px] overflow-y-hidden bg-[linear-gradient(var(--color-linea),var(--color-linea))] bg-[length:100%_1px] bg-[position:0_calc(100%-18px)] bg-no-repeat pb-[18px]'

/**
 * Los tramos rectos de la línea de acento, a los costados de la curva. Entran 2 px por debajo de la curva:
 * así, con anchos de medio píxel, no queda un corte blanco donde se juntan.
 */
function Rectas() {
  const recta = 'absolute top-0 h-[3px] w-[calc(50%-min(36px,50%)+2px)] -translate-y-full bg-acento'
  return (
    <>
      <span className={`${recta} left-0 rounded-l-full`} />
      <span className={`${recta} right-0 rounded-r-full`} />
    </>
  )
}

export function Pozo({
  tapa = true,
  className = 'top-full',
}: {
  tapa?: boolean
  className?: string
}) {
  return (
    <span aria-hidden className={`pointer-events-none absolute inset-x-0 text-acento ${className}`}>
      {/* Bajo la curva se tapa la línea gris de la fila, que si no la cruzaría por arriba. Va primero, para
          que no pise nunca la línea de acento */}
      {tapa && (
        <span className="absolute top-0 left-1/2 h-[3px] w-[min(72px,100%)] -translate-x-1/2 -translate-y-full bg-blanco" />
      )}
      <Rectas />
      {/* En una palabra corta (Dom, Todos) la curva se angosta al ancho de la palabra */}
      <svg
        viewBox="0 0 72 20"
        preserveAspectRatio="none"
        className="absolute -top-[3px] left-1/2 h-5 w-[min(72px,100%)] -translate-x-1/2 overflow-visible"
      >
        <path
          d="M0 1.5C17 1.5 20 17 36 17S55 1.5 72 1.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </span>
  )
}

/**
 * El recorrido de la línea de acento de la barra, en px, con el origen 2 px arriba del borde del encabezado
 * (donde empieza la línea de vidrio): recta a la altura de siempre, la curva de 72 px en el medio y recta otra
 * vez. Es el centro de la línea, de 3 px.
 */
function recorrido(ancho: number, banda?: { desde: number; hasta: number }) {
  const c = Math.min(72, ancho)
  const k = c / 72
  const a = (ancho - c) / 2
  const y = -1.5
  const curva = `C${a + 17 * k} ${y} ${a + 20 * k} 13.5 ${a + 36 * k} 13.5S${a + 55 * k} ${y} ${a + c} ${y}`
  return {
    linea: `M1.5 ${y}H${a}${curva}H${ancho - 1.5}`,
    // Lo de arriba de la línea, para el blanco que baja con la curva y para recortar el vidrio
    arriba: `M${a} ${y}${curva}H${a}Z`,
    soloCurva: `M${a} ${y}${curva}`,
    // El tramo del borde que dibuja el pozo: la curva y un poco de recta a cada lado, hasta el hueco del
    // borde del encabezado
    banda: banda ? `M${banda.desde} ${y}H${a}${curva}H${banda.hasta}` : `M${a} ${y}${curva}`,
  }
}

/**
 * El hueco que el encabezado le deja al pozo en su borde de abajo, en px desde la izquierda de la caja del
 * encabezado: la curva y 4 px de recta a cada lado, en píxeles enteros. Ahí el borde lo dibuja solo el pozo,
 * hundido con la curva; afuera, solo el encabezado. Así es un solo borde y no se pisan.
 */
export function huecoDelPozo(izquierda: number, ancho: number) {
  const curva = Math.min(72, ancho)
  const a = izquierda + (ancho - curva) / 2
  return { desde: Math.floor(a - 4), hasta: Math.ceil(a + curva + 4) }
}

/**
 * Ancho y opacidad de cada trazo del degradé del borde: el blanco baja de lleno a nada en 2 px, de a octavo
 * de píxel, del más ancho (y suave) al más angosto, que tapan juntos lo que corresponde a cada altura.
 */
const PASOS_BORDE = 16
const DEGRADE_BORDE = Array.from({ length: PASOS_BORDE }, (_, i) => {
  const j = PASOS_BORDE - i
  return [3 + (4 * j) / PASOS_BORDE, j === PASOS_BORDE ? 0.5 / PASOS_BORDE : 1 / (j + 0.5)] as const
})

/**
 * En la navegación principal de web la palabra no baja: el borde de abajo del encabezado se deforma
 * (13/12/2026). No es una pieza encima: se hunden juntos el blanco de la barra, la línea de vidrio de 2 px
 * del borde (al bajar por la página) y su sombra, y la línea de acento va por dentro, justo arriba del
 * vidrio, como en el resto del borde.
 *
 * Va justo debajo del encabezado, con la posición y el ancho del enlace elegido. Todo sale de un solo
 * recorrido (14/12/2026): la línea de acento es una sola, sin tramos sueltos; el blanco llega hasta el centro
 * de esa línea, así entre la línea y el vidrio no queda nada blanco; y el vidrio es una banda de 2 px pegada
 * por debajo de la línea en todo el ancho, con el mismo desenfoque que el borde del encabezado. Su capa
 * arranca 7 px más arriba, como la del encabezado (9 px), y va detrás del encabezado como aquella: así el
 * desenfoque toma lo mismo y se ve igual. Por eso la caja no lleva z-index y cada capa lleva el suyo.
 */
export function PozoBarra({
  sombra,
  izquierda,
  ancho,
  className = '',
  style,
}: {
  /** Al bajar, el encabezado lleva el vidrio y la sombra en el borde: la curva también. */
  sombra: boolean
  /** Posición y ancho del enlace elegido, en px desde la izquierda de la caja del encabezado. */
  izquierda: number
  ancho: number
  className?: string
  style?: React.CSSProperties
}) {
  const hueco = huecoDelPozo(izquierda, ancho)
  const r = recorrido(ancho, { desde: hueco.desde - izquierda, hasta: hueco.hasta - izquierda })
  const arribaCapa = 7
  const alto = 20 + arribaCapa
  // Máscara del vidrio: una franja de 7 px sobre la línea (3 de la línea y 2 a cada lado), solo la mitad de
  // abajo. Por alfa, para que ande en todos los navegadores
  const mascara = `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 ${-arribaCapa} ${ancho} ${alto}"><defs><mask id="m" maskUnits="userSpaceOnUse" x="-10" y="-40" width="${ancho + 20}" height="80"><path d="${r.banda}" fill="none" stroke="#fff" stroke-width="7"/><path d="M-10 -1.5H${ancho + 10}V-40H-10Z" fill="#000"/><path d="${r.arriba}" fill="#000"/></mask></defs><rect x="0" y="${-arribaCapa}" width="${ancho}" height="${alto}" fill="#fff" mask="url(#m)"/></svg>`,
  )}")`
  return (
    <span
      aria-hidden
      data-pozo-barra=""
      style={{ ...style, height: 20 }}
      className={`pointer-events-none absolute top-[calc(100%-2px)] ${className}`}
    >
      {/* La sombra, que sigue el borde hundido (en las rectas ya está la del encabezado) */}
      <svg
        width={ancho}
        height={20}
        viewBox={`0 0 ${ancho} 20`}
        className={`absolute inset-0 z-30 translate-y-1.5 overflow-visible blur-[6px] transition-opacity duration-200 ${sombra ? 'opacity-100' : 'opacity-0'}`}
      >
        <path d={r.soloCurva} fill="none" stroke="rgb(1 16 35 / 0.14)" strokeWidth={6} />
      </svg>
      {/* La línea de vidrio, pegada por debajo de la línea de acento */}
      <span
        className={`absolute inset-x-0 z-10 backdrop-blur-[18px] transition-opacity duration-200 ${sombra ? 'opacity-100' : 'opacity-0'}`}
        style={{
          top: -arribaCapa,
          height: alto,
          maskImage: mascara,
          WebkitMaskImage: mascara,
          maskSize: '100% 100%',
          WebkitMaskSize: '100% 100%',
        }}
      />
      <svg
        width={ancho}
        height={20}
        viewBox={`0 0 ${ancho} 20`}
        className="absolute inset-0 z-30 overflow-visible"
      >
        {/* El blanco de la barra baja con la curva hasta el centro de la línea de acento */}
        <path d={r.arriba} fill="var(--color-blanco)" />
        {/* El borde del encabezado es el blanco que se esfuma en 2 px sobre el vidrio: en la curva, lo mismo,
            pegado por debajo de la línea, en el hueco que le deja el encabezado. Dieciséis trazos cada vez más
            anchos y más suaves arman el mismo degradé parejo */}
        <g
          fill="none"
          stroke="var(--color-blanco)"
          className={`transition-opacity duration-200 ${sombra ? 'opacity-100' : 'opacity-0'}`}
        >
          {DEGRADE_BORDE.map(([ancho, opacidad]) => (
            <path key={ancho} d={r.banda} strokeWidth={ancho} strokeOpacity={opacidad} />
          ))}
        </g>
        <path
          d={r.linea}
          fill="none"
          stroke="var(--color-acento)"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}
