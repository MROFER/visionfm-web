'use client'

import {
  FieldError,
  PublishButton,
  useAuth,
  useConfig,
  useDocumentInfo,
  useEditDepth,
  useField,
  useFormFields,
  useHotkey,
} from '@payloadcms/ui'
import type { SelectFieldClientProps } from 'payload'
import { useEffect, useState } from 'react'

import { useGuardarBorrador } from '@/base/admin/acciones/Acciones'
import { tienePermiso, type UsuarioConPermisos } from '@/base/permisos/permisos'
import { useConversacion } from './usarConversacion'

type Paso = { nombre: string; clase: string }

const fechaCorta = (iso: string) =>
  new Intl.DateTimeFormat('es-UY', {
    weekday: 'long',
    day: 'numeric',
    month: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Montevideo',
  }).format(new Date(iso))

const fechaLarga = (iso: string) =>
  new Intl.DateTimeFormat('es-UY', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Montevideo',
  }).format(new Date(iso))

/** Si la nota tiene una publicación programada, cuándo (src/sitio/hooks/programada.ts). */
function useProgramada(id: number | string | undefined) {
  const {
    config: { routes, serverURL },
  } = useConfig()
  const [fecha, setFecha] = useState<string | null>(null)
  useEffect(() => {
    if (id === undefined) return
    let vigente = true
    fetch(`${serverURL ?? ''}${routes.api}/noticias/${id}/programada`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((r: { fecha?: string | null } | null) => {
        if (vigente) setFecha(r?.fecha ?? null)
      })
      .catch(() => {})
    return () => {
      vigente = false
    }
  }, [id, routes.api, serverURL])
  return fecha
}

/**
 * La caja Publicar de una nota (boceto aprobado el 21/12/2026): tres pasos (Borrador, En revisión,
 * Publicada; Devuelta y Programada en su lugar) y los botones de quien mira. El periodista guarda y envía
 * a revisión, nunca ve Publicar; el editor devuelve con un motivo, publica o programa. La fecha la pone el
 * servidor al publicar. El servidor valida cada paso (src/sitio/hooks/flujo-noticias.ts).
 */
export function PublicarNota({ path, field }: SelectFieldClientProps) {
  const { value: estado, showError } = useField<string>({ path: path ?? field.name })
  const { setValue: setComentario } = useField<string>({ path: 'comentarioEditor' })
  const { value: firma, setValue: setFirma } = useField<string>({ path: 'firma' })
  const autorId = useFormFields(([c]) => {
    const v = c.autor?.value as unknown
    return v && typeof v === 'object' ? (v as { id: unknown }).id : v
  })
  const { datos: conversacion } = useConversacion()
  const fecha = useFormFields(([c]) => c.fechaPublicacion?.value as string | null | undefined)
  const actualizada = useFormFields(
    ([c]) => c.fechaActualizacion?.value as string | null | undefined,
  )
  const { user } = useAuth()
  const { id, hasPublishedDoc } = useDocumentInfo()
  const { guardar, apagado } = useGuardarBorrador()
  const programada = useProgramada(id)
  const profundidad = useEditDepth()
  const [devolviendo, setDevolviendo] = useState(false)
  const [motivo, setMotivo] = useState('')

  const editor = tienePermiso(user as unknown as UsuarioConPermisos, 'noticias', 'publicar')
  const publicada = estado === 'publicada' || hasPublishedDoc
  const enRevision = estado === 'en-revision' || estado === 'aprobada'
  const devuelta = estado === 'devuelta'
  // La nota es de quien la crea; solo esa persona elige la firma (21/12/2026)
  const esMia = id === undefined || (autorId != null && String(autorId) === String(user?.id))
  const nombreAutor = esMia
    ? String((user as { nombre?: string } | null)?.nombre ?? '')
    : (conversacion?.autor?.nombre ?? '')

  const pasos: Paso[] = [
    { nombre: 'Borrador', clase: estado === 'borrador' && !publicada ? 'actual' : 'hecho' },
    {
      nombre: devuelta ? 'Devuelta' : 'En revisión',
      clase: devuelta ? 'devuelta' : enRevision ? 'actual' : publicada || programada ? 'hecho' : '',
    },
    {
      nombre: programada && !publicada ? 'Programada' : 'Publicada',
      clase: programada && !publicada ? 'programada' : publicada ? 'actual' : '',
    },
  ]
  if (pasos[0].clase === 'hecho' && estado === 'borrador' && !publicada) pasos[0].clase = 'actual'

  const guardarSimple = () => {
    if (!apagado) void guardar()
  }
  useHotkey({ cmdCtrlKey: true, editDepth: profundidad, keyCodes: ['s'] }, (e) => {
    e.preventDefault()
    e.stopPropagation()
    guardarSimple()
  })

  const devolver = async () => {
    if (!motivo.trim()) return
    setComentario(motivo)
    await guardar({ estadoEditorial: 'devuelta', comentarioEditor: motivo })
    setDevolviendo(false)
  }

  let dato: React.ReactNode = null
  const escrita = nombreAutor ? (
    <>
      Escrita por <b>{esMia ? 'vos' : nombreAutor}</b>.{' '}
    </>
  ) : null
  if (programada && !publicada)
    dato = (
      <>
        Sale sola el <b>{fechaCorta(programada)}</b>. Esa será su fecha.
      </>
    )
  else if (publicada && fecha)
    dato = (
      <>
        Publicada el <b>{fechaLarga(fecha)}</b>.
        {actualizada
          ? ` Actualizada el ${fechaLarga(actualizada)}.`
          : ' Si la corregís, muestra la hora de la corrección.'}
      </>
    )
  else if (enRevision)
    dato = editor ? 'Esperando tu revisión.' : 'Enviada a revisión. Les avisamos a los editores.'
  else if (!publicada) dato = 'La fecha se pone sola cuando se publica.'

  return (
    <div className="field-type mp-publicar">
      <FieldError path={path} showError={showError} />
      <div className="mp-estado__pasos" aria-label="Estado de la nota">
        {pasos.map((p, i) => (
          <span
            key={i}
            className={`mp-estado__paso${p.clase ? ` mp-estado__paso--${p.clase}` : ''}`}
            aria-current={p.clase === 'actual' || p.clase === 'devuelta' ? 'step' : undefined}
          >
            {p.nombre}
          </span>
        ))}
      </div>
      {(escrita || dato) && (
        <p className="mp-publicar__dato">
          {escrita}
          {dato}
        </p>
      )}
      {devuelta && (
        <div className="mp-publicar__aviso">
          {esMia
            ? 'Te la devolvieron: el pedido está en la conversación.'
            : 'Devuelta al autor. El pedido está en la conversación.'}
        </div>
      )}

      {devolviendo ? (
        <div className="mp-publicar__devolver">
          <label className="field-label" htmlFor="mp-motivo">
            Qué tiene que cambiar el autor
          </label>
          <textarea
            id="mp-motivo"
            rows={3}
            value={motivo}
            autoFocus
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Lo recibe por email."
          />
          <div className="mp-publicar__botones">
            <button
              type="button"
              className="mp-boton mp-boton--sec"
              onClick={() => setDevolviendo(false)}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="mp-boton mp-boton--pri"
              disabled={!motivo.trim()}
              onClick={() => void devolver()}
            >
              Devolver
            </button>
          </div>
        </div>
      ) : (
        <div className="mp-publicar__botones">
          {editor ? (
            <>
              {enRevision ? (
                <button
                  type="button"
                  className="mp-boton mp-boton--sec"
                  onClick={() => setDevolviendo(true)}
                >
                  Devolver al autor
                </button>
              ) : (
                <button
                  type="button"
                  className="mp-boton mp-boton--sec"
                  disabled={apagado}
                  onClick={guardarSimple}
                >
                  {publicada ? 'Guardar sin publicar' : 'Guardar borrador'}
                </button>
              )}
              <div className="mp-publicar__publicar">
                <PublishButton label={publicada ? 'Publicar cambios' : 'Publicar'} />
              </div>
            </>
          ) : publicada ? (
            <button
              type="button"
              className="mp-boton mp-boton--pri"
              disabled={apagado}
              onClick={() => void guardar({ estadoEditorial: 'en-revision' })}
            >
              Enviar corrección a revisión
            </button>
          ) : enRevision ? (
            <button
              type="button"
              className="mp-boton mp-boton--sec"
              disabled={apagado}
              onClick={guardarSimple}
            >
              Guardar cambios
            </button>
          ) : (
            <>
              <button
                type="button"
                className="mp-boton mp-boton--sec"
                disabled={apagado}
                onClick={guardarSimple}
              >
                Guardar borrador
              </button>
              <button
                type="button"
                className="mp-boton mp-boton--pri"
                onClick={() => void guardar({ estadoEditorial: 'en-revision' })}
              >
                {devuelta ? 'Reenviar a revisión' : 'Enviar a revisión'}
              </button>
            </>
          )}
        </div>
      )}
      {editor && enRevision && !devolviendo && (
        <button
          type="button"
          className="mp-publicar__link"
          disabled={apagado}
          onClick={guardarSimple}
        >
          Guardar cambios sin publicar
        </button>
      )}

      <div className="mp-firma">
        <p className="mp-firma__titulo">Firma en el sitio</p>
        <div className="mp-firma__opciones" role="radiogroup" aria-label="Firma en el sitio">
          {[
            { valor: 'autor', nombre: nombreAutor || 'Quien la escribió' },
            { valor: 'redaccion', nombre: 'Redacción' },
          ].map((o) => {
            const elegida = (firma || 'autor') === o.valor
            return (
              <button
                key={o.valor}
                type="button"
                role="radio"
                aria-checked={elegida}
                disabled={!esMia}
                className={`mp-firma__opcion${elegida ? ' mp-firma__opcion--elegida' : ''}`}
                onClick={() => setFirma(o.valor)}
              >
                {o.nombre}
              </button>
            )
          })}
        </div>
        <p className="mp-firma__nota">Solo la elige quien escribió la nota.</p>
      </div>
    </div>
  )
}
