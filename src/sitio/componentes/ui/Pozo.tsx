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

/** La línea de vidrio del borde (2 px), siguiendo la curva: se usa como máscara de la capa con desenfoque. */
const BANDA_VIDRIO = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 20" preserveAspectRatio="none"><path d="M0 0H72V2C55 2 52 17 36 17S17 2 0 2Z" fill="none"/><path d="M0 1C17 1 20 16 36 16S55 1 72 1" fill="none" stroke="#000" stroke-width="2"/></svg>',
)}")`

/**
 * En la navegación principal de web la palabra no baja: el borde de abajo del encabezado se deforma
 * (13/12/2026). No es una pieza encima: se hunden juntos el blanco de la barra, la línea de vidrio de 2 px
 * del borde (al bajar por la página) y su sombra, y la línea de acento va por dentro, justo arriba del
 * vidrio, como en el resto del borde. Va justo debajo del encabezado, con la posición y el ancho del enlace
 * elegido; arranca 2 px más arriba, donde empieza la línea de vidrio.
 */
export function PozoBarra({
  sombra,
  className = '',
  style,
}: {
  /** Al bajar, el encabezado lleva el vidrio y la sombra en el borde: la curva también. */
  sombra: boolean
  className?: string
  style?: React.CSSProperties
}) {
  const capa = 'absolute inset-0 h-full w-full overflow-visible'
  return (
    <span
      aria-hidden
      data-pozo-barra=""
      style={style}
      className={`pointer-events-none absolute top-[calc(100%-2px)] z-30 h-5 ${className}`}
    >
      <span className="absolute inset-y-0 left-1/2 w-[min(72px,100%)] -translate-x-1/2">
        {/* La sombra, que sigue el borde hundido */}
        <svg
          viewBox="0 0 72 20"
          preserveAspectRatio="none"
          className={`${capa} translate-y-1.5 blur-[6px] transition-opacity duration-200 ${sombra ? 'opacity-100' : 'opacity-0'}`}
        >
          <path
            d="M0 1C17 1 20 16 36 16S55 1 72 1"
            fill="none"
            stroke="rgb(1 16 35 / 0.14)"
            strokeWidth={6}
          />
        </svg>
        {/* La línea de vidrio, hundida con la curva */}
        <span
          className={`${capa} backdrop-blur-[18px] transition-opacity duration-200 ${sombra ? 'opacity-100' : 'opacity-0'}`}
          style={{
            maskImage: BANDA_VIDRIO,
            WebkitMaskImage: BANDA_VIDRIO,
            maskSize: '100% 100%',
            WebkitMaskSize: '100% 100%',
          }}
        />
        {/* El blanco de la barra, hasta donde empieza el vidrio; sin vidrio (arriba de todo), hasta el borde */}
        <svg viewBox="0 0 72 20" preserveAspectRatio="none" className={capa}>
          <path
            d={
              sombra
                ? 'M0 0H72V0C55 0 52 15 36 15S17 0 0 0Z'
                : 'M0 0H72V2C55 2 52 17 36 17S17 2 0 2Z'
            }
            fill="var(--color-blanco)"
          />
        </svg>
      </span>
      {/* La línea de acento: recta a los costados y por la curva, por dentro del borde */}
      <span className="absolute top-0 left-0 h-[3px] w-[calc(50%-min(36px,50%))] -translate-y-full rounded-l-full bg-acento" />
      <span className="absolute top-0 right-0 h-[3px] w-[calc(50%-min(36px,50%))] -translate-y-full rounded-r-full bg-acento" />
      <svg
        viewBox="0 -3 72 20"
        preserveAspectRatio="none"
        className="absolute inset-y-0 left-1/2 h-full w-[min(72px,100%)] -translate-x-1/2 -translate-y-[3px] overflow-visible text-acento"
      >
        <path
          d="M0 -1.5C17 -1.5 20 13.5 36 13.5S55 -1.5 72 -1.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </span>
  )
}
