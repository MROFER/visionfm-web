'use client'

import { FieldError, useConfig, useDocumentInfo, useField, useFormFields } from '@payloadcms/ui'
import type { SelectFieldClientComponent } from 'payload'
import Link from 'next/link'
import { type CSSProperties, useEffect, useState } from 'react'

import { estadoEstreno, ultimoDiaDeEstreno } from '@/sitio/cinevision/estreno'
import { EstadoDeLaNota } from '../nota/EstadoDeLaNota'
import { dominioDelSitio } from '../nota/usarSeccion'

const texto = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const ZONA = 'America/Montevideo'
const fechaCorta = (iso: string) =>
  new Date(iso).toLocaleDateString('es-UY', { timeZone: ZONA, day: '2-digit', month: '2-digit' })

/** El ID con su letra (P-12, F-345): la boletería usa ese número (22/12/2026). */
export function EtiquetaId({ letra, id }: { letra: 'P' | 'F'; id?: number | string | null }) {
  if (id == null) return null
  return (
    <span className="mp-id" title="Identificador: no cambia nunca">
      {letra}-{id}
    </span>
  )
}

/** Bajo el título de la película: el ID, el estado y sus fechas, como en las notas. */
export function EstadoDeLaPelicula() {
  const { id } = useDocumentInfo()
  return (
    <>
      <EtiquetaId letra="P" id={id} />
      <EstadoDeLaNota />
    </>
  )
}

/**
 * Idiomas y formatos como botones que se marcan con un toque (boceto del 22/12/2026), en vez del
 * desplegable. Guarda lo mismo que el select de Payload.
 */
export const Botones: SelectFieldClientComponent = ({ field, path }) => {
  const { value, setValue, showError, errorMessage } = useField<string[] | string | null>({
    path: path ?? field.name,
  })
  const elegidos = Array.isArray(value) ? value : value ? [value] : []
  const opciones = field.options.map((o) =>
    typeof o === 'string' ? { label: o, value: o } : { label: String(o.label), value: o.value },
  )
  const etiqueta = typeof field.label === 'string' ? field.label : field.name
  // Con varias opciones (idiomas) se marcan y desmarcan; con una sola (la etiqueta) se elige una
  const cambiar = (v: string) =>
    field.hasMany
      ? setValue(elegidos.includes(v) ? elegidos.filter((e) => e !== v) : [...elegidos, v])
      : setValue(v)
  return (
    <div
      className={`field-type mp-botones${showError ? ' error' : ''}`}
      style={
        field.admin?.width ? ({ '--field-width': field.admin.width } as CSSProperties) : undefined
      }
    >
      <span className="field-label">
        {etiqueta}
        {field.required && <span className="required">*</span>}
      </span>
      <FieldError path={path} message={errorMessage} showError={showError} />
      <div className="mp-botones__fila" role="group" aria-label={etiqueta}>
        {opciones.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={elegidos.includes(o.value)}
            className={`mp-boton-pastilla${elegidos.includes(o.value) ? ' mp-boton-pastilla--on' : ''}`}
            onClick={() => cambiar(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
      {typeof field.admin?.description === 'string' && (
        <p className="field-description">{field.admin.description}</p>
      )}
    </div>
  )
}

/** Debajo de la fecha: qué muestra el sitio hoy y hasta cuándo, con la etiqueta elegida. */
export function EstadoDelEstreno() {
  const fecha = useFormFields(([c]) => c.fechaEstreno?.value as string | null | undefined)
  const etiqueta = useFormFields(
    ([c]) => (c.etiquetaEstreno?.value as string | undefined) ?? 'estreno',
  )
  const estado = estadoEstreno(fecha)
  const palabra = etiqueta === 'reestreno' ? 'Reestreno' : etiqueta === 'sin' ? null : 'Estreno'
  let tono = 'gris'
  let nombre = 'En cartelera'
  let detalle = 'Sin fecha, sale en la cartelera sin etiqueta.'
  if (fecha) {
    const desde = fechaCorta(fecha)
    const hasta = fechaCorta(`${ultimoDiaDeEstreno(fecha)}T12:00:00Z`)
    if (estado === 'proximo') {
      tono = 'azul'
      nombre = palabra ? `Próximo ${palabra.toLowerCase()}` : 'Próximamente'
      detalle = palabra
        ? `Hasta el ${desde} sale en «Próximos estrenos». Del ${desde} al ${hasta} lleva la etiqueta «${palabra}», y después queda «En cartelera».`
        : `Hasta el ${desde} sale en «Próximos estrenos». Desde el ${desde} queda «En cartelera», sin etiqueta.`
    } else if (estado === 'estreno' && palabra) {
      tono = 'verde'
      nombre = palabra
      detalle = `Lleva la etiqueta «${palabra}» hasta el ${hasta}. Después queda «En cartelera».`
    } else {
      detalle = palabra
        ? `Ya pasó su semana de ${palabra.toLowerCase()}.`
        : 'Sale en la cartelera sin etiqueta.'
    }
  }
  return (
    <div className="field-type mp-estreno">
      <span className={`mp-etiqueta mp-etiqueta--${tono}`}>{nombre}</span>
      <p className="field-description">{detalle}</p>
    </div>
  )
}

type FuncionCorta = {
  id: number
  fechaHora: string
  idioma: string
  formato: string
  borrador?: boolean
}
const ABREV: Record<string, string> = { subtitulada: 'SUB', doblada: 'DOB' }
const diaYHora = (iso: string) => {
  const d = new Date(iso)
  const dia = d.toLocaleDateString('es-UY', { timeZone: ZONA, weekday: 'short', day: 'numeric' })
  const hora = d.toLocaleTimeString('es-UY', {
    timeZone: ZONA,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
  return `${dia.charAt(0).toUpperCase()}${dia.slice(1).replace('.', '').replace(',', '')} · ${hora}`
}

/** Las próximas funciones de la película y el botón para programar más (boceto del 22/12/2026). */
export function FuncionesDeLaPelicula() {
  const { id } = useDocumentInfo()
  const {
    config: { routes, serverURL },
  } = useConfig()
  const [datos, setDatos] = useState<{ docs: FuncionCorta[]; total: number } | null>(null)

  useEffect(() => {
    if (!id) return
    const q = new URLSearchParams({
      'where[pelicula][equals]': String(id),
      'where[fechaHora][greater_than_equal]': new Date().toISOString(),
      sort: 'fechaHora',
      limit: '4',
      depth: '0',
    })
    fetch(`${serverURL ?? ''}${routes.api}/funciones?${q}`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => j && setDatos({ docs: j.docs, total: j.totalDocs }))
      .catch(() => {})
  }, [id, routes.api, serverURL])

  const programar = `${routes.admin}/collections/funciones/programar${id ? `?pelicula=${id}` : ''}`
  if (!id)
    return (
      <p className="field-description mp-funciones-peli__vacio">
        Guardá la película para programar sus funciones.
      </p>
    )
  return (
    <div className="field-type mp-funciones-peli">
      {datos && datos.total > 0 && (
        <span className="mp-funciones-peli__total">
          {datos.total === 1 ? '1 próxima' : `${datos.total} próximas`}
        </span>
      )}
      {datos && datos.total === 0 && (
        <p className="field-description">No tiene funciones por delante.</p>
      )}
      {datos && datos.docs.length > 0 && (
        <ul className="mp-funciones-peli__lista">
          {datos.docs.slice(0, 3).map((f) => (
            <li key={f.id}>
              <Link href={`${routes.admin}/collections/funciones/${f.id}`}>
                <span>
                  {diaYHora(f.fechaHora)}
                  {f.borrador && <em> · borrador</em>}
                </span>
                <small>
                  <EtiquetaId letra="F" id={f.id} /> {ABREV[f.idioma] ?? f.idioma}{' '}
                  {f.formato.toUpperCase()}
                </small>
              </Link>
            </li>
          ))}
          {datos.total > 3 && <li className="mp-funciones-peli__mas">y {datos.total - 3} más</li>}
        </ul>
      )}
      <Link href={programar} className="mp-boton mp-boton--pri mp-funciones-peli__boton">
        + Programar funciones
      </Link>
    </div>
  )
}

/** Cómo sale la película en Google y al compartirla, con lo que el sitio usa si no se personaliza. */
export function VistaEnGooglePelicula() {
  const datos = useFormFields(([c]) => ({
    titulo: texto(c['seo.titulo']?.value) || texto(c.titulo?.value),
    descripcion: texto(c['seo.descripcion']?.value) || texto(c.sinopsis?.value),
  }))
  return (
    <div className="field-type mp-google">
      <span className="field-label">Cómo se ve en Google y redes</span>
      <div className="mp-google__caja">
        <div className="mp-google__url">{dominioDelSitio()} › cinevision</div>
        <div className="mp-google__titulo">{datos.titulo || 'El título de la película'}</div>
        <div className="mp-google__texto">{datos.descripcion.slice(0, 160) || 'La sinopsis.'}</div>
      </div>
      <p className="field-description">
        Usa el título, la sinopsis y el afiche. Para cambiarlos solo acá, abrí «Personalizar para
        Google y redes».
      </p>
    </div>
  )
}
