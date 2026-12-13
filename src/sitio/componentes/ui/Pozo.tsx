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
 * Para la fila de pestañas, en lugar de `border-b border-linea`: la línea gris va 16 px más arriba del
 * borde, y ese lugar queda para la curva, que si no la cinta del celular (con scroll de costado) cortaría.
 */
export const FILA_CON_POZO =
  '-mb-4 bg-[linear-gradient(var(--color-linea),var(--color-linea))] bg-[length:100%_1px] bg-[position:0_calc(100%-16px)] bg-no-repeat pb-4'

export function Pozo({
  tapa = true,
  className = 'top-full',
}: {
  tapa?: boolean
  className?: string
}) {
  return (
    <span aria-hidden className={`pointer-events-none absolute inset-x-0 text-acento ${className}`}>
      <span className="absolute top-0 left-0 h-[3px] w-[calc(50%-min(36px,50%))] -translate-y-full rounded-l-full bg-current" />
      <span className="absolute top-0 right-0 h-[3px] w-[calc(50%-min(36px,50%))] -translate-y-full rounded-r-full bg-current" />
      {/* Bajo la curva se tapa la línea gris de la fila, que si no la cruzaría por arriba */}
      {tapa && (
        <span className="absolute top-0 left-1/2 h-[3px] w-[min(72px,100%)] -translate-x-1/2 -translate-y-full bg-blanco" />
      )}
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
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </span>
  )
}

/**
 * En la navegación principal de web la palabra no baja: el pozo deforma el borde de abajo del encabezado.
 * La curva va rellena del blanco del encabezado, como si la barra se hundiera, con la línea de acento por
 * el contorno. Va justo debajo del encabezado, con la posición y el ancho del enlace elegido.
 */
export function PozoBarra({
  sombra,
  className = '',
  style,
}: {
  /** Al bajar, el encabezado lleva sombra: la curva también. */
  sombra: boolean
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <span
      aria-hidden
      style={style}
      className={`pointer-events-none absolute top-full z-30 text-acento ${className}`}
    >
      <span className="absolute top-0 left-0 h-[3px] w-[calc(50%-min(36px,50%))] -translate-y-full rounded-l-full bg-current" />
      <span className="absolute top-0 right-0 h-[3px] w-[calc(50%-min(36px,50%))] -translate-y-full rounded-r-full bg-current" />
      <svg
        viewBox="0 0 72 20"
        preserveAspectRatio="none"
        className={`absolute -top-[3px] left-1/2 h-5 w-[min(72px,100%)] -translate-x-1/2 overflow-visible transition-[filter] duration-200 ${
          sombra ? 'drop-shadow-[0_6px_6px_rgb(1_16_35/0.12)]' : ''
        }`}
      >
        <path d="M0 0H72V1.5C55 1.5 52 17 36 17S17 1.5 0 1.5Z" fill="var(--color-blanco)" />
        <path
          d="M0 1.5C17 1.5 20 17 36 17S55 1.5 72 1.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </span>
  )
}
