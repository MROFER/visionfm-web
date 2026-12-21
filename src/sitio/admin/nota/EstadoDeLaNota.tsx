'use client'

import { useDocumentInfo, useFormFields } from '@payloadcms/ui'
import { useSyncExternalStore } from 'react'

import { fechaDeLaNota } from './fechas'

const medioMinuto = () => Math.floor(Date.now() / 30000)
const cadaMedioMinuto = (avisar: () => void) => {
  const reloj = window.setInterval(avisar, 30000)
  return () => window.clearInterval(reloj)
}

/** Con las clases de la etiqueta de Payload, que ya tiene su color (estilo.scss). */
function EtiquetaDeEstado({ publicada }: { publicada: boolean }) {
  return (
    <div className="status" title={publicada ? 'Publicado' : 'Borrador'}>
      <span className="status__value">{publicada ? 'Publicada' : 'Borrador'}</span>
    </div>
  )
}

/**
 * Bajo el título de la nota, el estado y, si está publicada, las fechas que ve el lector (21/12/2026):
 * "Publicada el 21/12 11:30 · Actualizada el 21/12 18:05". Al lado siguen Última modificación y Creado.
 */
export function EstadoDeLaNota() {
  const { hasPublishedDoc, unpublishedVersionCount } = useDocumentInfo()
  const publicada = useFormFields(([c]) => c.fechaPublicacion?.value as string | null | undefined)
  const actualizada = useFormFields(
    ([c]) => c.fechaActualizacion?.value as string | null | undefined,
  )
  // La hora se lee recién en el navegador (en el servidor daría otro "hace…") y se renueva cada 30 s
  const tic = useSyncExternalStore(cadaMedioMinuto, medioMinuto, () => null)
  const ahora = tic === null ? null : new Date(tic * 30000)

  const partes: string[] = []
  if (!ahora) return <EtiquetaDeEstado publicada={hasPublishedDoc} />
  if (hasPublishedDoc && publicada) {
    partes.push(`Publicada el ${fechaDeLaNota(publicada, ahora)}`)
    if (actualizada) partes.push(`Actualizada el ${fechaDeLaNota(actualizada, ahora)}`)
    if (unpublishedVersionCount > 0) partes.push('Hay cambios sin publicar')
  }

  return (
    <>
      <EtiquetaDeEstado publicada={hasPublishedDoc} />
      {partes.length > 0 && <span className="mp-fechas-nota">{partes.join(' · ')}</span>}
    </>
  )
}
