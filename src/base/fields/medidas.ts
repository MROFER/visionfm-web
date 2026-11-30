import type { PayloadRequest } from 'payload'

const idDe = (v: unknown) => (v && typeof v === 'object' ? (v as { id: unknown }).id : v)

/**
 * Validación de una imagen de `medios` con medidas exactas (anuncios, carrusel). Solo revisa una imagen
 * recién elegida: si la que ya estaba guardada no mide justo eso (por ejemplo, de antes de fijar las
 * medidas), no traba guardar otros cambios del mismo formulario.
 */
export const medidasExactas =
  (ancho: number, alto: number) =>
  async (
    valor: unknown,
    { req, required, previousValue }: { req: PayloadRequest; required?: boolean; previousValue?: unknown },
  ) => {
    if (!valor) return required ? 'Obligatorio.' : true
    const id = idDe(valor)
    if (previousValue != null && String(idDe(previousValue)) === String(id)) return true
    const imagen = await req.payload
      .findByID({ collection: 'medios', id: id as number, depth: 0, req })
      .catch(() => null)
    if (!imagen) return true
    return imagen.width === ancho && imagen.height === alto
      ? true
      : `La imagen tiene que medir ${ancho}×${alto} px; esta mide ${imagen.width}×${imagen.height}.`
  }
