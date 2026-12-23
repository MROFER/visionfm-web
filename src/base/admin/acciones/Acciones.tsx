'use client'

import {
  ConfirmationModal,
  FormSubmit,
  PublishButton,
  SaveButton,
  toast,
  UnpublishButton,
  useConfig,
  useDocumentInfo,
  useDocumentTitle,
  useEditDepth,
  useForm,
  useFormModified,
  useHotkey,
  useLocale,
  useModal,
  useOperation,
  useRouteTransition,
  useTranslation,
} from '@payloadcms/ui'
import { usePathname, useRouter } from 'next/navigation'
import { formatAdminURL } from 'payload/shared'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { tituloNuevo } from './nuevo'

/*
 * Guardar, publicar, despublicar y eliminar van al final de cada pantalla del panel, no arriba ni fijos
 * (boceto B aprobado el 4/12/2026). Payload los sigue armando en su barra de arriba, con sus permisos y sus
 * atajos de teclado; estos componentes los reemplazan y los dibujan en el pie del formulario con un portal,
 * así siguen adentro del formulario y una sola vez. Los tres puntos de arriba se esconden (estilo.scss).
 *
 * Los textos: "Guardar" al crear y "Guardar cambios" al editar. Con borradores: "Guardar borrador" y
 * "Publicar" (en notas, "Publicar nota") mientras no está publicado; ya publicado, "Guardar sin publicar"
 * y "Publicar cambios", y Programar publicación desaparece.
 */

type Lugar = 'guardar' | 'zona'

/**
 * Guardar va adentro de la caja del formulario, abajo de todo, cuando la ficha es una sola caja (23/12/2026).
 * Va pegado debajo de la caja y se dibuja como parte de ella (estilo.scss): lo de adentro de la caja lo
 * arma Payload, que podría sumar un campo después de algo nuestro. Las fichas armadas por secciones (la
 * nota) siguen con el pie de siempre.
 */
function guardarEnLaCaja(form: HTMLFormElement) {
  const caja = form.querySelector<HTMLElement>('.document-fields__edit > .document-fields__fields')
  if (!caja || caja.querySelector(':scope > .collapsible-field')) return null
  let lugar = caja.nextElementSibling as HTMLElement | null
  if (!lugar?.classList.contains('mp-final__guardar--en-caja')) {
    lugar = document.createElement('div')
    lugar.className = 'mp-final__guardar mp-final__guardar--en-caja'
    // Justo debajo de la caja: en Mi cuenta, después vienen el idioma y el tema, que no se guardan con esto
    caja.after(lugar)
  }
  return lugar
}

/** El pie del formulario donde va cada cosa; lo arma el primero que lo necesita. */
function usePie(lugar: Lugar) {
  const [destino, setDestino] = useState<HTMLElement | null>(null)
  const ancla = useCallback(
    (marca: HTMLSpanElement | null) => {
      const form = marca?.closest('form')
      if (!form) return
      const enLaCaja = lugar === 'guardar' ? guardarEnLaCaja(form) : null
      if (enLaCaja) {
        setDestino(enLaCaja)
        return
      }
      let pie = form.querySelector<HTMLElement>(':scope > .mp-final')
      if (!pie) {
        pie = document.createElement('div')
        pie.className = 'mp-final gutter gutter--left gutter--right'
        pie.innerHTML = '<div class="mp-final__guardar"></div><div class="mp-final__zona"></div>'
        form.appendChild(pie)
      }
      setDestino(pie.querySelector<HTMLElement>(`.mp-final__${lugar}`))
    },
    [lugar],
  )
  return { ancla, destino }
}

/** Una marca invisible en la barra de arriba y el contenido en el pie. */
function AlPie({ lugar, children }: { lugar: Lugar; children: React.ReactNode }) {
  const { ancla, destino } = usePie(lugar)
  return (
    <>
      <span ref={ancla} hidden />
      {destino && createPortal(children, destino)}
    </>
  )
}

/** Colecciones y fichas sin borradores: Guardar / Guardar cambios. */
export function GuardarAlFinal() {
  const operacion = useOperation()
  return (
    <AlPie lugar="guardar">
      <SaveButton label={operacion === 'create' ? 'Guardar' : 'Guardar cambios'} />
    </AlPie>
  )
}

/**
 * Mi cuenta: Payload la arma sin los botones de la colección y deja su Guardar arriba. Este va al final y el
 * de arriba se esconde (estilo.scss). Es un botón de enviar común: el atajo Ctrl+S ya lo tiene el de arriba.
 */
export function GuardarCuenta() {
  const ruta = usePathname()
  const modificado = useFormModified()
  if (!ruta.endsWith('/account')) return null
  return (
    <AlPie lugar="guardar">
      <FormSubmit buttonId="action-save-cuenta" disabled={!modificado} size="medium" type="submit">
        Guardar cambios
      </FormSubmit>
    </AlPie>
  )
}

/** Publicar (o "Publicar nota") mientras no está publicado; después, "Publicar cambios" y sin programar. */
export function PublicarAlFinal() {
  const { collectionSlug, hasPublishedDoc } = useDocumentInfo()
  const etiqueta = hasPublishedDoc
    ? 'Publicar cambios'
    : collectionSlug === 'noticias'
      ? 'Publicar nota'
      : 'Publicar'
  return (
    <AlPie lugar="guardar">
      <div className="mp-final__publicar" data-publicado={hasPublishedDoc ? '' : undefined}>
        <PublishButton label={etiqueta} />
      </div>
    </AlPie>
  )
}

/**
 * Guardar sin publicar, como el botón de Payload (sin validar). `extra` suma valores al guardado: así la nota
 * se envía a revisión o se devuelve en el mismo paso (src/sitio/admin/nota/PublicarNota.tsx).
 */
export function useGuardarBorrador() {
  const {
    config: {
      routes: { api },
    },
  } = useConfig()
  const { id, collectionSlug, globalSlug, setUnpublishedVersionCount, uploadStatus } = useDocumentInfo()
  const modificado = useFormModified()
  const { code: idioma } = useLocale()
  const { submit } = useForm()
  const operacion = useOperation()
  const apagado = (operacion === 'update' && !modificado) || uploadStatus === 'uploading'

  const guardar = useCallback(
    async (extra: Record<string, unknown> = {}) => {
      const busqueda = `?locale=${idioma}&depth=0&fallback-locale=null&draft=true`
      let action: string | undefined
      let method: 'PATCH' | 'POST' = 'POST'
      if (collectionSlug) {
        action = formatAdminURL({
          apiRoute: api,
          path: `/${collectionSlug}${id ? `/${id}` : ''}${busqueda}`,
        })
        if (id) method = 'PATCH'
      }
      if (globalSlug) action = formatAdminURL({ apiRoute: api, path: `/globals/${globalSlug}${busqueda}` })
      await submit({ action, method, overrides: { ...extra, _status: 'draft' }, skipValidation: true })
      setUnpublishedVersionCount((n) => n + 1)
    },
    [idioma, collectionSlug, globalSlug, api, id, submit, setUnpublishedVersionCount],
  )
  return { guardar, apagado }
}

/**
 * Guardar borrador: lo mismo que el botón de Payload (guarda sin publicar, sin validar), con el texto que
 * corresponde. Con la nota ya publicada dice "Guardar sin publicar": el sitio sigue con la versión publicada.
 */
export function BorradorAlFinal() {
  const { hasPublishedDoc } = useDocumentInfo()
  const { guardar, apagado } = useGuardarBorrador()
  const boton = useRef<HTMLButtonElement>(null)
  const profundidad = useEditDepth()

  useHotkey({ cmdCtrlKey: true, editDepth: profundidad, keyCodes: ['s'] }, (e) => {
    e.preventDefault()
    e.stopPropagation()
    boton.current?.click()
  })

  return (
    <AlPie lugar="guardar">
      <FormSubmit
        buttonId="action-save-draft"
        buttonStyle="secondary"
        className="save-draft"
        disabled={apagado}
        onClick={() => {
          if (!apagado) void guardar()
        }}
        ref={boton}
        size="medium"
        type="button"
      >
        {hasPublishedDoc ? 'Guardar sin publicar' : 'Guardar borrador'}
      </FormSubmit>
    </AlPie>
  )
}

/** Arriba, en los tres puntos, no va nada: Despublicar está en el pie. */
export function Nada() {
  return null
}

/**
 * Una ficha nueva se titula "Nuevo tipo de entrada", "Nueva película"… hasta que se le escribe el nombre
 * (23/12/2026). Payload pone "[Sin título]", y lo vuelve a poner si se borra el nombre: se cambia cada vez.
 * Las migas leen el título del encabezado, así que también dicen "Nuevo…".
 */
export function TituloAlCrear() {
  const { id, collectionSlug } = useDocumentInfo()
  const { getEntityConfig } = useConfig()
  const { title, setDocumentTitle } = useDocumentTitle()
  const { i18n } = useTranslation()
  const singular = collectionSlug ? getEntityConfig({ collectionSlug })?.labels.singular : undefined
  const nuevo = typeof singular === 'string' ? tituloNuevo(singular) : ''
  const sinTitulo = `[${i18n.t('general:untitled')}]`

  useEffect(() => {
    if (id || !nuevo || (title && title !== sinTitulo)) return
    // En el cuadro siguiente: al abrir la ficha, Payload pone "[Sin título]" en el mismo momento
    const cuadro = requestAnimationFrame(() => setDocumentTitle(nuevo))
    return () => cancelAnimationFrame(cuadro)
  }, [id, nuevo, title, sinTitulo, setDocumentTitle])

  return null
}

/** Pide confirmación y elimina; después vuelve a la lista. */
function Eliminar({ id, slug, singular, titulo }: { id: string; slug: string; singular: string; titulo: string }) {
  const {
    config: {
      routes: { admin, api },
    },
  } = useConfig()
  const { openModal } = useModal()
  const { setModified } = useForm()
  const router = useRouter()
  const { startRouteTransition } = useRouteTransition()
  const modal = `mp-eliminar-${id}`

  const eliminar = useCallback(async () => {
    setModified(false)
    try {
      const res = await fetch(formatAdminURL({ apiRoute: api, path: `/${slug}/${id}` }), {
        credentials: 'include',
        method: 'DELETE',
      })
      if (res.ok) {
        toast.success(`Se eliminó "${titulo}".`)
        startRouteTransition(() => router.push(formatAdminURL({ adminRoute: admin, path: `/collections/${slug}` })))
        return
      }
      const json = (await res.json().catch(() => null)) as { errors?: { message: string }[] } | null
      toast.error(json?.errors?.[0]?.message ?? `No se pudo eliminar "${titulo}".`)
    } catch {
      toast.error(`No se pudo eliminar "${titulo}".`)
    }
  }, [setModified, api, slug, id, titulo, startRouteTransition, router, admin])

  return (
    <>
      <button className="mp-final__boton mp-final__boton--peligro" id="action-delete" onClick={() => openModal(modal)} type="button">
        Eliminar
      </button>
      <ConfirmationModal
        body={`Vas a eliminar ${singular.toLowerCase()} "${titulo}". No se puede deshacer.`}
        confirmingLabel="Eliminando…"
        confirmLabel="Eliminar"
        heading="Eliminar"
        modalSlug={modal}
        onConfirm={eliminar}
      />
    </>
  )
}

/** Crea una copia y la abre. Si hay cambios sin guardar, avisa que la copia sale sin ellos. */
function Duplicar({ id, slug }: { id: string; slug: string }) {
  const {
    config: {
      routes: { admin, api },
    },
  } = useConfig()
  const { code: idioma } = useLocale()
  const { openModal } = useModal()
  const modificado = useFormModified()
  const { setModified } = useForm()
  const router = useRouter()
  const { startRouteTransition } = useRouteTransition()
  const modal = `mp-duplicar-${id}`

  const duplicar = useCallback(async () => {
    setModified(false)
    try {
      const res = await fetch(
        formatAdminURL({ apiRoute: api, path: `/${slug}/${id}/duplicate?locale=${idioma}&depth=0` }),
        { credentials: 'include', method: 'POST' },
      )
      const json = (await res.json().catch(() => null)) as { doc?: { id: number | string } } | null
      if (res.ok && json?.doc) {
        toast.success('Se creó la copia.')
        startRouteTransition(() =>
          router.push(formatAdminURL({ adminRoute: admin, path: `/collections/${slug}/${json.doc!.id}` })),
        )
        return
      }
      toast.error('No se pudo duplicar.')
    } catch {
      toast.error('No se pudo duplicar.')
    }
  }, [setModified, api, slug, id, idioma, startRouteTransition, router, admin])

  return (
    <>
      <button
        className="mp-final__boton"
        id="action-duplicate"
        onClick={() => (modificado ? openModal(modal) : void duplicar())}
        type="button"
      >
        Duplicar
      </button>
      <ConfirmationModal
        body="Hay cambios sin guardar. La copia sale sin ellos."
        confirmLabel="Duplicar sin guardar"
        heading="Duplicar"
        modalSlug={modal}
        onConfirm={duplicar}
      />
    </>
  )
}

/**
 * Al final, aparte de guardar: Despublicar y Eliminar (y Duplicar, solo en Publicidades). Reemplazan los
 * tres puntos de arriba, que también traían "Crear" (para eso está el botón de cada lista). En Mi cuenta
 * no va nada: ahí solo se guarda.
 */
export function ZonaAlFinal() {
  const ruta = usePathname()
  const { getEntityConfig } = useConfig()
  const { id, collectionSlug, hasDeletePermission, hasPublishedDoc, title } = useDocumentInfo()
  if (!id || !collectionSlug || ruta.endsWith('/account')) return null
  const coleccion = getEntityConfig({ collectionSlug })
  if (!coleccion) return null
  const singular = typeof coleccion.labels.singular === 'string' ? coleccion.labels.singular : 'documento'
  const conBorradores = Boolean(coleccion.versions?.drafts)
  const duplicar = collectionSlug === 'anuncios'
  if (!hasDeletePermission && !duplicar && !(conBorradores && hasPublishedDoc)) return null

  return (
    <AlPie lugar="zona">
      <p className="mp-final__aviso">
        {conBorradores && hasPublishedDoc
          ? 'Despublicar lo saca del sitio y lo deja como borrador. Eliminar no se puede deshacer.'
          : 'Eliminar no se puede deshacer.'}
      </p>
      <div className="mp-final__botones">
        {duplicar && <Duplicar id={String(id)} slug={collectionSlug} />}
        {conBorradores && <UnpublishButton />}
        {hasDeletePermission && (
          <Eliminar id={String(id)} singular={singular} slug={collectionSlug} titulo={title || singular} />
        )}
      </div>
    </AlPie>
  )
}
