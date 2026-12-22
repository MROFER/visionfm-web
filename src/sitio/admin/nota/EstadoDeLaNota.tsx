'use client'

import { useDocumentInfo, useFormFields } from '@payloadcms/ui'
import { useSyncExternalStore } from 'react'

import { fechaDeLaNota } from './fechas'

const sinCambios = () => () => {}

/** Con las clases de la etiqueta de Payload, que ya tiene su color (estilo.scss). */
function EtiquetaDeEstado({ publicada }: { publicada: boolean }) {
  return (
    <div className="status" title={publicada ? 'Publicado' : 'Borrador'}>
      <span className="status__value">{publicada ? 'Publicada' : 'Borrador'}</span>
    </div>
  )
}

/**
 * Bajo el título de la nota, el estado y su historia en orden y con un solo formato (21/12/2026): Creada,
 * Publicada (la que ve el lector), Actualizada si se publicó una corrección y, si hay algo guardado que el
 * lector todavía no ve, "Cambios sin publicar". En un borrador, la última modificación.
 */
export function EstadoDeLaNota() {
  const { hasPublishedDoc, unpublishedVersionCount, data } = useDocumentInfo()
  // En una nota, fechaPublicacion; en una entrevista, publicadaEn
  const publicada = useFormFields(
    ([c]) => (c.fechaPublicacion?.value ?? c.publicadaEn?.value) as string | null | undefined,
  )
  const actualizada = useFormFields(
    ([c]) => c.fechaActualizacion?.value as string | null | undefined,
  )
  const creada = data?.createdAt as string | undefined
  const guardada = data?.updatedAt as string | undefined
  // El año se compara con el de hoy recién en el navegador, para no diferir del servidor
  const enNavegador = useSyncExternalStore(
    sinCambios,
    () => true,
    () => false,
  )
  const ahora = enNavegador ? new Date() : null

  const partes: string[] = []
  if (ahora) {
    if (creada) partes.push(`Creada ${fechaDeLaNota(creada, ahora)}`)
    if (hasPublishedDoc) {
      if (publicada) partes.push(`Publicada ${fechaDeLaNota(publicada, ahora)}`)
      if (actualizada) partes.push(`Actualizada ${fechaDeLaNota(actualizada, ahora)}`)
      if (unpublishedVersionCount > 0)
        partes.push(
          `Cambios sin publicar${guardada ? ` (guardado ${fechaDeLaNota(guardada, ahora)})` : ''}`,
        )
    } else if (guardada) {
      partes.push(`Última modificación ${fechaDeLaNota(guardada, ahora)}`)
    }
  }

  return (
    <>
      <EtiquetaDeEstado publicada={hasPublishedDoc} />
      {partes.map((parte) => (
        <span key={parte} className="mp-fechas-nota">
          {parte}
        </span>
      ))}
    </>
  )
}
