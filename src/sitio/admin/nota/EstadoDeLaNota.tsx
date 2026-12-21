'use client'

import { useDocumentInfo, useFormFields } from '@payloadcms/ui'
import { useSyncExternalStore } from 'react'

import { fechaDeLaNota, haceCuanto } from './fechas'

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
 * Bajo el título de la nota, el estado y las fechas que ve el lector (21/12/2026): "Publicada el 21/12
 * 11:30 · Actualizada el 21/12 18:05". Sin publicar, cuándo se guardó. Reemplaza "Última modificación" y
 * "Creado", que son datos internos y cambian con cualquier borrador.
 */
export function EstadoDeLaNota() {
  const { hasPublishedDoc, unpublishedVersionCount, savedDocumentData } = useDocumentInfo()
  const publicada = useFormFields(([c]) => c.fechaPublicacion?.value as string | null | undefined)
  const actualizada = useFormFields(
    ([c]) => c.fechaActualizacion?.value as string | null | undefined,
  )
  const guardada = savedDocumentData?.updatedAt as string | undefined
  // La hora se lee recién en el navegador (en el servidor daría otro "hace…") y se renueva cada 30 s
  const tic = useSyncExternalStore(cadaMedioMinuto, medioMinuto, () => null)
  const ahora = tic === null ? null : new Date(tic * 30000)

  const partes: string[] = []
  if (!ahora) return <EtiquetaDeEstado publicada={hasPublishedDoc} />
  if (hasPublishedDoc && publicada) {
    partes.push(`Publicada el ${fechaDeLaNota(publicada, ahora)}`)
    if (actualizada) partes.push(`Actualizada el ${fechaDeLaNota(actualizada, ahora)}`)
    if (unpublishedVersionCount > 0 && guardada)
      partes.push(`Cambios sin publicar, guardados ${haceCuanto(guardada, ahora)}`)
  } else if (guardada) {
    partes.push(`Guardada ${haceCuanto(guardada, ahora)}`)
  }

  return (
    <>
      <EtiquetaDeEstado publicada={hasPublishedDoc} />
      {partes.length > 0 && <span className="mp-fechas-nota">{partes.join(' · ')}</span>}
    </>
  )
}
