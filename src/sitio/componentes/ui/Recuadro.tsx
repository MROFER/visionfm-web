/**
 * La marca de "estás acá" en las pestañas (14/12/2026): un recuadro blanco, rectangular con las esquinas
 * redondeadas, con borde gris perla y una sombra suave que lo despega. La palabra queda en negro y la fila
 * no lleva línea gris abajo. Desde el 14/12/2026 también en la navegación principal de web, en lugar del pozo.
 * Las esquinas van con `rounded-[8px]`: el tema deja todo recto y `rounded-lg` no redondea.
 *
 * Va adentro del enlace o botón elegido, que tiene que ser `relative isolate`: el recuadro queda detrás de
 * la palabra. Cada pestaña lleva `px-3`, así la palabra tiene aire adentro del recuadro.
 */
export function Recuadro() {
  return (
    <span
      aria-hidden
      data-recuadro=""
      className="pointer-events-none absolute inset-x-0 inset-y-1.5 -z-10 rounded-[8px] border border-linea bg-blanco shadow-[0_2px_6px_rgb(1_16_35/0.08),0_8px_18px_rgb(1_16_35/0.06)]"
    />
  )
}

/**
 * Para la fila de pestañas. Abajo queda lugar para la sombra, que si no la cinta del celular (con scroll de
 * costado) cortaría; la cinta se mueve solo de costado. La fila se corre 12 px a cada lado, lo mismo que el
 * `px-3` de cada pestaña: así las palabras siguen alineadas con la columna y el recuadro de la primera no
 * se corta. Por eso los espacios entre pestañas son 24 px más chicos que antes.
 */
export const FILA_PESTANAS = '-mx-3 -mb-[18px] overflow-y-hidden pb-[18px]'
