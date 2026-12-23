'use client'

import { useFormFields } from '@payloadcms/ui'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSearchParams } from 'next/navigation'

import { FRASE_DEL_CAMBIO, FRASE_PROPIA } from '@/sitio/conversacion/conversacion'
import { avisarQueCambio, cuando, useConversacion, type MensajeDeLaNota } from './usarConversacion'

const conRol = (m: MensajeDeLaNota) =>
  m.autor
    ? `${m.autor.nombre}${m.autor.rol ? ` (${m.autor.rol.toLowerCase()})` : ''}`
    : 'El sistema'

/** Un mensaje con texto: en amarillo si es una devolución, en celeste si es tuyo, en gris si es del otro. */
function Mensaje({ m }: { m: MensajeDeLaNota }) {
  const tono = m.tipo === 'devolvio' ? 'devolvio' : m.propio ? 'propio' : 'otro'
  return (
    <div className={`mp-conv__msg mp-conv__msg--${tono}`}>
      <div className="mp-conv__quien">
        <b>{m.propio ? 'Vos' : conRol(m)}</b> · {cuando(m.fecha)}
        {m.tipo !== 'mensaje' && ` · ${FRASE_DEL_CAMBIO[m.tipo]}`}
      </div>
      <p className="mp-conv__texto">{m.texto}</p>
    </div>
  )
}

/** Un cambio de estado sin texto: una línea gris con un punto. */
function Cambio({ m }: { m: MensajeDeLaNota }) {
  if (m.tipo === 'mensaje') return null
  const frase = m.propio
    ? FRASE_PROPIA[m.tipo]
    : !m.autor
      ? m.tipo === 'publico'
        ? 'Se publicó a la hora programada'
        : FRASE_DEL_CAMBIO[m.tipo]
      : `${m.autor.nombre} ${FRASE_DEL_CAMBIO[m.tipo]}`
  return (
    <p className="mp-conv__cambio">
      {frase} · {cuando(m.fecha)}
    </p>
  )
}

/**
 * La conversación de la nota en el panel al costado (boceto aprobado el 21/12/2026): toda la historia con su
 * propio scroll, una raya donde empiezan los nuevos y el campo para escribir siempre abajo. La nota queda a la
 * vista y se puede seguir corrigiendo. Se cierra con la × o con Esc.
 */
function Panel({
  mensajes,
  base,
  titulo,
  cerrar,
}: {
  mensajes: MensajeDeLaNota[]
  base: string
  titulo: string
  cerrar: () => void
}) {
  // Dónde empiezan los nuevos se decide al abrir: después se marcan como vistos
  const [primerNuevo] = useState(() => mensajes.find((m) => m.nuevo)?.id ?? null)
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const lista = useRef<HTMLDivElement>(null)
  const campo = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (mensajes.some((m) => m.nuevo))
      void fetch(`${base}/leida`, { method: 'POST', credentials: 'include' }).then(avisarQueCambio)
  }, [base, mensajes])

  // Al abrir, va a donde empiezan los nuevos; después, cada mensaje nuevo lleva al final
  const yaUbicada = useRef(false)
  useEffect(() => {
    const el = lista.current
    if (!el) return
    const raya = el.querySelector<HTMLElement>('.mp-conv__raya')
    if (raya && !yaUbicada.current) el.scrollTop = raya.offsetTop - 12
    else el.scrollTop = el.scrollHeight
    yaUbicada.current = true
  }, [mensajes.length])

  useEffect(() => {
    campo.current?.focus()
    const conEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cerrar()
    }
    window.addEventListener('keydown', conEsc)
    // Mientras está abierto, se fija cada tanto si el otro escribió
    const reloj = window.setInterval(avisarQueCambio, 20000)
    return () => {
      window.removeEventListener('keydown', conEsc)
      window.clearInterval(reloj)
    }
  }, [cerrar])

  const enviar = async () => {
    const limpio = texto.trim()
    if (!limpio || enviando) return
    setEnviando(true)
    setError(null)
    const r = await fetch(base, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texto: limpio }),
    }).catch(() => null)
    setEnviando(false)
    if (!r?.ok) {
      const cuerpo = (await r?.json().catch(() => null)) as { error?: string } | null
      setError(cuerpo?.error ?? 'No se pudo enviar. Probá de nuevo.')
      return
    }
    setTexto('')
    avisarQueCambio()
  }

  return createPortal(
    <aside className="mp-conv-panel" role="dialog" aria-label="Conversación de la nota">
      <header className="mp-conv-panel__cabeza">
        <h2>
          Conversación<span> · {titulo || 'Nota sin título'}</span>
        </h2>
        <button
          type="button"
          className="mp-conv-panel__cerrar"
          onClick={cerrar}
          aria-label="Cerrar"
        >
          ×
        </button>
      </header>
      <div className="mp-conv-panel__lista" ref={lista}>
        {mensajes.length === 0 && (
          <p className="mp-conv__vacio">
            Todavía no hay mensajes. Lo que escribas le llega al otro por aviso y email.
          </p>
        )}
        {mensajes.map((m) => (
          <div key={m.id}>
            {m.id === primerNuevo && <div className="mp-conv__raya">Nuevos</div>}
            {m.texto ? <Mensaje m={m} /> : <Cambio m={m} />}
          </div>
        ))}
      </div>
      <form
        className="mp-conv-panel__escribir"
        onSubmit={(e) => {
          e.preventDefault()
          void enviar()
        }}
      >
        {error && <p className="mp-conv__error">{error}</p>}
        <textarea
          ref={campo}
          rows={2}
          value={texto}
          maxLength={2000}
          placeholder="Escribí un mensaje…"
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            // Enter envía; Shift+Enter baja de renglón
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              void enviar()
            }
          }}
        />
        <button
          type="submit"
          className="mp-boton mp-boton--pri"
          disabled={!texto.trim() || enviando}
        >
          Enviar
        </button>
      </form>
    </aside>,
    document.body,
  )
}

/**
 * En la columna de la nota, la conversación con el editor ocupa siempre lo mismo: el último mensaje, cuántos
 * hay sin leer y "Ver conversación", que la abre entera en un panel al costado (21/12/2026). Un aviso de la
 * campana o del email llega con `?conversacion=1` y la abre directo.
 */
export function Conversacion() {
  const { datos, base } = useConversacion()
  const titulo = useFormFields(([c]) => (c.titulo?.value as string | undefined) ?? '')
  const parametros = useSearchParams()
  const [abierta, setAbierta] = useState(() => parametros.get('conversacion') === '1')

  const cerrar = useCallback(() => {
    setAbierta(false)
    const url = new URL(window.location.href)
    if (url.searchParams.has('conversacion')) {
      url.searchParams.delete('conversacion')
      window.history.replaceState(null, '', url)
    }
  }, [])

  // Nota sin guardar, o una que quien mira no puede conversar
  if (!base || !datos) return null

  const conTexto = datos.mensajes.filter((m) => m.texto)
  const ultimo = conTexto.at(-1)
  const cantidad = conTexto.length

  return (
    <div className="field-type mp-conv">
      <div className="mp-conv__cabeza">
        <h3>Conversación</h3>
        {datos.nuevos > 0 && (
          <span className="mp-conv__nuevos">
            {datos.nuevos} {datos.nuevos === 1 ? 'nuevo' : 'nuevos'}
          </span>
        )}
      </div>
      {ultimo ? (
        <Mensaje m={ultimo} />
      ) : (
        <p className="mp-conv__vacio">Sin mensajes. Si algo no está claro, escribile acá.</p>
      )}
      <div className="mp-conv__pie">
        <span>{cantidad === 1 ? '1 mensaje' : cantidad ? `${cantidad} mensajes` : ''}</span>
        <button type="button" className="mp-conv__ver" onClick={() => setAbierta(true)}>
          {cantidad ? 'Ver conversación' : 'Escribir un mensaje'} →
        </button>
      </div>
      {abierta && <Panel mensajes={datos.mensajes} base={base} titulo={titulo} cerrar={cerrar} />}
    </div>
  )
}
