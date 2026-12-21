import type { Estado } from '../lib/flujo-editorial'

/** Lo que queda anotado en la conversación de una nota. Lógica pura: sirve en el servidor y en el panel. */
export type TipoMensaje =
  | 'mensaje'
  | 'creo'
  | 'envio'
  | 'reenvio'
  | 'correccion'
  | 'devolvio'
  | 'publico'

/** Qué cambio de estado se anota en la conversación, o `null` si no corresponde anotar nada. */
export function tipoPorCambio(
  anterior: Estado | null | undefined,
  nuevo: Estado | null | undefined,
): TipoMensaje | null {
  if (!nuevo || anterior === nuevo) return null
  if (nuevo === 'en-revision') {
    if (anterior === 'devuelta') return 'reenvio'
    if (anterior === 'publicada') return 'correccion'
    return 'envio'
  }
  if (nuevo === 'devuelta') return 'devolvio'
  if (nuevo === 'publicada') return 'publico'
  return null
}

/** Cómo se cuenta cada cambio, después del nombre de quien lo hizo. */
export const FRASE_DEL_CAMBIO: Record<Exclude<TipoMensaje, 'mensaje'>, string> = {
  creo: 'creó la nota',
  envio: 'la mandó a revisión',
  reenvio: 'la reenvió a revisión',
  correccion: 'mandó una corrección a revisión',
  devolvio: 'la devolvió',
  publico: 'la publicó',
}

/** Lo mismo, cuando lo hizo quien mira. */
export const FRASE_PROPIA: Record<Exclude<TipoMensaje, 'mensaje'>, string> = {
  creo: 'Creaste la nota',
  envio: 'La mandaste a revisión',
  reenvio: 'La reenviaste a revisión',
  correccion: 'Mandaste una corrección a revisión',
  devolvio: 'La devolviste',
  publico: 'La publicaste',
}

export type MensajeGuardado = {
  autor?: unknown
  tipo?: string | null
  texto?: string | null
  leidoPor?: unknown[] | null
}

const idDe = (valor: unknown) =>
  String(valor && typeof valor === 'object' ? (valor as { id: unknown }).id : valor)

/**
 * Cuenta como nuevo lo que escribió otro y todavía no viste. Los avisos sin texto (la mandó a revisión, la
 * publicó) se ven en la conversación pero no suman al número: ya los cuenta la campana o el estado.
 */
export function esNuevoPara(mensaje: MensajeGuardado, usuario: number | string): boolean {
  if (!mensaje.texto?.trim()) return false
  if (mensaje.autor != null && idDe(mensaje.autor) === String(usuario)) return false
  return !(mensaje.leidoPor ?? []).some((id) => idDe(id) === String(usuario))
}
