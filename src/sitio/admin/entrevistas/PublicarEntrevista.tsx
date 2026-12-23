'use client'

import {
  PublishButton,
  useAuth,
  useDocumentInfo,
  useEditDepth,
  useFormFields,
  useHotkey,
} from '@payloadcms/ui'

import { useGuardarBorrador } from '@/base/admin/acciones/Acciones'
import { tienePermiso, type UsuarioConPermisos } from '@/base/permisos/permisos'

/**
 * La caja Publicar de una entrevista, como la de la nota (boceto aprobado el 21/12/2026): dos pasos
 * (Borrador, Publicada), quién la subió y los botones de quien mira. Quien publica en Radio guarda o
 * publica; quien no, guarda el borrador y la publica un editor. La fecha de publicación la pone el servidor.
 */
export function PublicarEntrevista() {
  return <CajaPublicar area="radio" nombreArea="Radio" />
}

/** La de una película: igual, para Cinevisión y sin quién la subió (22/12/2026). */
export function PublicarPelicula() {
  return <CajaPublicar area="cinevision" nombreArea="Cinevisión" />
}

function CajaPublicar({ area, nombreArea }: { area: 'radio' | 'cinevision'; nombreArea: string }) {
  const { user } = useAuth()
  const { id, hasPublishedDoc } = useDocumentInfo()
  const { guardar, apagado } = useGuardarBorrador()
  const profundidad = useEditDepth()
  const autorId = useFormFields(([c]) => {
    const v = c.autor?.value as unknown
    return v && typeof v === 'object' ? (v as { id: unknown }).id : v
  })
  const subidaPor = useFormFields(([c]) => c.subidaPor?.value as string | null | undefined)

  const editor = tienePermiso(user as unknown as UsuarioConPermisos, area, 'publicar')
  const esMia = id === undefined || (autorId != null && String(autorId) === String(user?.id))
  const nombre = area !== 'radio' ? null : esMia ? 'vos' : subidaPor

  const guardarSimple = () => {
    if (!apagado) void guardar()
  }
  useHotkey({ cmdCtrlKey: true, editDepth: profundidad, keyCodes: ['s'] }, (e) => {
    e.preventDefault()
    e.stopPropagation()
    guardarSimple()
  })

  return (
    <div className="field-type mp-publicar">
      <div className="mp-estado__pasos mp-estado__pasos--dos" aria-label="Estado">
        <span
          className={`mp-estado__paso mp-estado__paso--${hasPublishedDoc ? 'hecho' : 'actual'}`}
          aria-current={hasPublishedDoc ? undefined : 'step'}
        >
          Borrador
        </span>
        <span
          className={`mp-estado__paso${hasPublishedDoc ? ' mp-estado__paso--actual' : ''}`}
          aria-current={hasPublishedDoc ? 'step' : undefined}
        >
          Publicada
        </span>
      </div>
      <p className="mp-publicar__dato">
        {nombre && (
          <>
            Subida por <b>{nombre}</b>.{' '}
          </>
        )}
        {!hasPublishedDoc &&
          (editor
            ? 'La fecha se pone sola cuando se publica.'
            : `La publica un editor de ${nombreArea}.`)}
      </p>
      <div className="mp-publicar__botones">
        <button
          type="button"
          className="mp-boton mp-boton--sec"
          disabled={apagado}
          onClick={guardarSimple}
        >
          {hasPublishedDoc ? 'Guardar sin publicar' : 'Guardar borrador'}
        </button>
        {editor && (
          <div className="mp-publicar__publicar">
            <PublishButton label={hasPublishedDoc ? 'Publicar cambios' : 'Publicar'} />
          </div>
        )}
      </div>
    </div>
  )
}
