'use client'

import { toast } from '@payloadcms/ui'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { finDe, instante, type Ocupada, primeraQueOcupa } from '../../cinevision/superposicion'
import { lunesDe } from '../../cinevision/semana'
import { Icono } from '../panel/Iconos'
import { EntradasDeLaFuncion, type EntradasDeLaFuncionProps } from './EntradasDeLaFuncion'

type Peli = { id: number; titulo: string; duracion: number; idiomas: string[]; formatos: string[] }
type Cercana = Ocupada & { id: number; idioma: string; formato: string }
type Datos = { pelicula: number; fecha: string; hora: string; idioma: string; formato: string }

const ZONA = 'America/Montevideo'
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]
const IDIOMA: Record<string, string> = { subtitulada: 'Subtitulada', doblada: 'Doblada' }
const FORMATO: Record<string, string> = { '2d': '2D', '3d': '3D' }

const horaDe = (ms: number) =>
  new Date(ms).toLocaleTimeString('es-UY', {
    timeZone: ZONA,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
const diaDe = (ms: number) => new Date(ms).toLocaleDateString('en-CA', { timeZone: ZONA })
const fechaLarga = (iso: string) => {
  const d = DIAS[new Date(`${iso}T12:00:00Z`).getUTCDay()]
  return `${d.charAt(0).toUpperCase()}${d.slice(1)} ${Number(iso.slice(8, 10))} de ${MESES[Number(iso.slice(5, 7)) - 1]}`
}
const rango = (o: { inicio: number; duracion: number }) =>
  `de ${horaDe(o.inicio)} a ${horaDe(finDe(o))}`

/** Tarjeta que se puede plegar, como en el boceto */
function Tarjeta({
  titulo,
  id,
  children,
}: {
  titulo: string
  id: string
  children: React.ReactNode
}) {
  const [plegada, setPlegada] = useState(false)
  return (
    <section
      className={`pf-tarjeta pf-plegable${plegada ? ' pf-plegada' : ''}`}
      aria-labelledby={id}
    >
      <div className="pf-t-cab">
        <h2 className="pf-t-tit" id={id}>
          {titulo}
        </h2>
        <button
          type="button"
          className="pf-mini pf-plegar"
          aria-expanded={!plegada}
          aria-label={plegada ? `Mostrar ${titulo}` : `Plegar ${titulo}`}
          onClick={() => setPlegada((x) => !x)}
        >
          <Icono nombre="abajo" />
        </button>
      </div>
      {!plegada && children}
    </section>
  )
}

export function FuncionCliente({
  funcion,
  peliculas,
  cerca,
  api,
  admin,
  puedeEditar,
  puedeBorrar,
  entradas,
  boleteria,
}: {
  funcion: {
    id: number
    pelicula: number
    fechaHora: string
    idioma: string
    formato: string
    borrador: boolean
  }
  peliculas: Peli[]
  cerca: Cercana[]
  api: string
  admin: string
  puedeEditar: boolean
  puedeBorrar: boolean
  /** Las entradas que ofrece; `null` para quien no ve los tipos de entrada */
  entradas: Pick<
    EntradasDeLaFuncionProps,
    'formato' | 'diaDeLaSemana' | 'tipos' | 'elegidos'
  > | null
  boleteria?: string
}) {
  const router = useRouter()
  const lista = `${admin}/collections/funciones`
  const guardados: Datos = {
    pelicula: funcion.pelicula,
    fecha: diaDe(Date.parse(funcion.fechaHora)),
    hora: horaDe(Date.parse(funcion.fechaHora)),
    idioma: funcion.idioma,
    formato: funcion.formato,
  }
  const [datos, setDatos] = useState<Datos>(guardados)
  const [ocupado, setOcupado] = useState(false)
  const [confirmarGuardar, setConfirmarGuardar] = useState(false)
  const [confirmarBorrar, setConfirmarBorrar] = useState(false)
  const reloj = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(reloj.current), [])

  // Al volver de guardar, el formulario toma lo que quedó en la base
  const clave = `${funcion.pelicula}|${funcion.fechaHora}|${funcion.idioma}|${funcion.formato}`
  const [ultima, setUltima] = useState(clave)
  if (ultima !== clave) {
    setUltima(clave)
    setDatos(guardados)
  }

  const peliDe = (id: number) => peliculas.find((p) => p.id === id)
  const guardada = peliDe(funcion.pelicula)
  const peli = peliDe(datos.pelicula) ?? guardada
  const tituloGuardado = guardada?.titulo ?? 'Función'
  const inicioGuardado = Date.parse(funcion.fechaHora)
  const actual = { inicio: inicioGuardado, duracion: guardada?.duracion ?? 0 }
  const diaGuardado = diaDe(inicioGuardado)
  // Con qué publicada se cruza tal como está guardada (para Publicar) y como quedaría (para Guardar)
  const ocupaGuardada = primeraQueOcupa(actual, cerca, funcion.id)
  const nueva = { inicio: instante(datos.fecha, datos.hora), duracion: peli?.duracion ?? 0 }
  const ocupaNueva =
    datos.fecha && datos.hora ? primeraQueOcupa(nueva, cerca, funcion.id) : undefined
  const cambio = JSON.stringify(datos) !== JSON.stringify(guardados)

  const delDia = cerca
    .filter((f) => diaDe(f.inicio) === diaGuardado)
    .sort((a, b) => a.inicio - b.inicio)

  const cambiar = (campo: keyof Datos, valor: string) => {
    setConfirmarGuardar(false)
    setDatos((d) => {
      if (campo !== 'pelicula') return { ...d, [campo]: valor }
      const p = peliDe(Number(valor))
      return {
        ...d,
        pelicula: Number(valor),
        idioma: p?.idiomas.includes(d.idioma) ? d.idioma : (p?.idiomas[0] ?? d.idioma),
        formato: p?.formatos.includes(d.formato) ? d.formato : (p?.formatos[0] ?? d.formato),
      }
    })
  }

  const pedir = async (metodo: 'PATCH' | 'DELETE', cuerpo?: object) => {
    setOcupado(true)
    try {
      const r = await fetch(`${api}/${funcion.id}`, {
        method: metodo,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: cuerpo ? JSON.stringify(cuerpo) : undefined,
      })
      const j = (await r.json().catch(() => ({}))) as {
        doc?: { borrador?: boolean }
        errors?: { message?: string; data?: { errors?: { message?: string }[] } }[]
      }
      if (!r.ok) {
        const msj = j.errors?.[0]?.data?.errors?.[0]?.message ?? j.errors?.[0]?.message
        toast.error(msj ?? 'No se pudo guardar.')
        return null
      }
      return j
    } catch {
      toast.error('No se pudo guardar.')
      return null
    } finally {
      setOcupado(false)
    }
  }

  const guardar = async () => {
    if (!datos.fecha || !datos.hora) {
      toast.error('Completá la fecha y la hora.')
      return
    }
    // Si se superpone y está publicada, el primer toque avisa que pasa a borrador
    if (ocupaNueva && !funcion.borrador && !confirmarGuardar) {
      toast.warning(
        `Se superpone con ${ocupaNueva.titulo} ${rango(ocupaNueva)}. Si guardás, pasa a borrador y sale de la cartelera.`,
      )
      setConfirmarGuardar(true)
      clearTimeout(reloj.current)
      reloj.current = setTimeout(() => setConfirmarGuardar(false), 5000)
      return
    }
    setConfirmarGuardar(false)
    const j = await pedir('PATCH', {
      pelicula: datos.pelicula,
      fechaHora: new Date(nueva.inicio).toISOString(),
      idioma: datos.idioma,
      formato: datos.formato,
    })
    if (!j) return
    const quedoBorrador = Boolean(j.doc?.borrador)
    toast.success(
      quedoBorrador
        ? funcion.borrador
          ? ocupaNueva
            ? 'Guardada. Sigue en borrador porque se superpone.'
            : 'Guardada. Ya no se superpone: la podés publicar.'
          : 'Guardada como borrador: salió de la cartelera hasta que la corrijas.'
        : 'Cambios guardados.',
    )
    router.refresh()
  }

  const publicar = async () => {
    const j = await pedir('PATCH', { borrador: false })
    if (!j) return
    toast.success('Publicada: ya está en la cartelera.')
    router.refresh()
  }

  const borrar = async () => {
    if (!confirmarBorrar) {
      setConfirmarBorrar(true)
      clearTimeout(reloj.current)
      reloj.current = setTimeout(() => setConfirmarBorrar(false), 4000)
      return
    }
    const j = await pedir('DELETE')
    if (!j) return
    toast.success('Función borrada.')
    router.push(`${lista}?semana=${lunesDe(diaGuardado)}`)
  }

  const duplicar = `${lista}/programar?${new URLSearchParams({
    pelicula: String(datos.pelicula),
    desde: datos.fecha || diaGuardado,
    hora: datos.hora || horaDe(inicioGuardado),
    idioma: datos.idioma,
    formato: datos.formato,
  })}`

  return (
    <div className="gutter--left gutter--right pf">
      <header className="list-header pf-cab-fn">
        <h1 className="list-header__title">{tituloGuardado}</h1>
        <p className="pf-sub-titulo">
          <span className="mp-id">F-{funcion.id}</span> {fechaLarga(diaGuardado)} ·{' '}
          {horaDe(inicioGuardado)} a {horaDe(finDe(actual))} ·{' '}
          {IDIOMA[funcion.idioma] ?? funcion.idioma} {FORMATO[funcion.formato] ?? funcion.formato}
        </p>
        <span className={`pf-estado-chip${funcion.borrador ? ' pf-es-borrador' : ''}`}>
          <Icono nombre={funcion.borrador ? 'alerta' : 'check'} />
          <span>{funcion.borrador ? 'Borrador, sin publicar' : 'En la cartelera'}</span>
        </span>
      </header>

      <div className="pf-funcion">
        <div className="pf-columna">
          <Tarjeta titulo="Datos de la función" id="pf-t-fn">
            {funcion.borrador && (
              <p className={`pf-fn-estado${ocupaGuardada ? '' : ' pf-listo'}`}>
                <Icono nombre={ocupaGuardada ? 'alerta' : 'check'} />
                <span>
                  <b>Borrador, sin publicar.</b>{' '}
                  {ocupaGuardada
                    ? `Se superpone con ${ocupaGuardada.titulo} ${rango(ocupaGuardada)}, que ya está publicada. Cambiá la hora o el día de una de las dos para poder publicarla.`
                    : 'Ya no se superpone con nada: la podés publicar.'}
                </span>
              </p>
            )}
            <fieldset className="pf-form-fn" disabled={!puedeEditar || ocupado}>
              <div className="pf-campo pf-ancho">
                <label className="pf-etiqueta" htmlFor="pf-f-peli">
                  Película
                </label>
                <select
                  className="pf-entrada"
                  id="pf-f-peli"
                  value={datos.pelicula}
                  onChange={(e) => cambiar('pelicula', e.target.value)}
                >
                  {peliculas.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.titulo}
                    </option>
                  ))}
                </select>
              </div>
              <div className="pf-campo">
                <label className="pf-etiqueta" htmlFor="pf-f-fecha">
                  Fecha
                </label>
                <input
                  className="pf-entrada"
                  id="pf-f-fecha"
                  type="date"
                  value={datos.fecha}
                  onChange={(e) => cambiar('fecha', e.target.value)}
                />
              </div>
              <div className="pf-campo">
                <label className="pf-etiqueta" htmlFor="pf-f-hora">
                  Hora
                </label>
                <input
                  className="pf-entrada"
                  id="pf-f-hora"
                  type="time"
                  value={datos.hora}
                  onChange={(e) => cambiar('hora', e.target.value)}
                />
              </div>
              <div className="pf-campo">
                <label className="pf-etiqueta" htmlFor="pf-f-idioma">
                  Idioma
                </label>
                <select
                  className="pf-entrada"
                  id="pf-f-idioma"
                  value={datos.idioma}
                  onChange={(e) => cambiar('idioma', e.target.value)}
                >
                  {(peli?.idiomas ?? []).map((x) => (
                    <option key={x} value={x}>
                      {IDIOMA[x] ?? x}
                    </option>
                  ))}
                </select>
              </div>
              <div className="pf-campo">
                <label className="pf-etiqueta" htmlFor="pf-f-formato">
                  Formato
                </label>
                <select
                  className="pf-entrada"
                  id="pf-f-formato"
                  value={datos.formato}
                  onChange={(e) => cambiar('formato', e.target.value)}
                >
                  {(peli?.formatos ?? []).map((x) => (
                    <option key={x} value={x}>
                      {FORMATO[x] ?? x}
                    </option>
                  ))}
                </select>
              </div>
            </fieldset>
            {puedeEditar && (
              <div className="pf-acciones-fn">
                {funcion.borrador && (
                  <button
                    className="pf-btn pf-btn-negro"
                    type="button"
                    disabled={Boolean(ocupaGuardada) || ocupado || cambio}
                    title={
                      ocupaGuardada
                        ? 'No se puede publicar mientras se superponga'
                        : cambio
                          ? 'Guardá los cambios primero'
                          : undefined
                    }
                    onClick={publicar}
                  >
                    Publicar
                  </button>
                )}
                <button
                  className={`pf-btn ${funcion.borrador ? 'pf-btn-linea' : 'pf-btn-negro'}${confirmarGuardar ? ' pf-confirmar' : ''}`}
                  type="button"
                  disabled={ocupado || !cambio}
                  onClick={guardar}
                >
                  {confirmarGuardar ? 'Guardar como borrador' : 'Guardar cambios'}
                </button>
                <Link className="pf-btn pf-btn-linea" href={duplicar}>
                  <Icono nombre="copiar" />
                  Duplicar en otros días
                </Link>
                {puedeBorrar && (
                  <button
                    className={`pf-borrar${confirmarBorrar ? ' pf-confirmar' : ''}`}
                    type="button"
                    disabled={ocupado}
                    onClick={borrar}
                  >
                    {confirmarBorrar ? 'Tocá de nuevo para borrar' : 'Borrar función'}
                  </button>
                )}
              </div>
            )}
          </Tarjeta>

          {entradas && (
            <Tarjeta titulo="Entradas" id="pf-t-entradas">
              <EntradasDeLaFuncion
                {...entradas}
                funcion={funcion.id}
                api={api}
                admin={admin}
                puedeEditar={puedeEditar}
                boleteria={boleteria}
              />
            </Tarjeta>
          )}
        </div>

        <Tarjeta titulo={`${fechaLarga(diaGuardado)} en Cinevisión`} id="pf-t-dia">
          <ul className="pf-lista">
            {delDia.map((x) => {
              const esta = x.id === funcion.id
              return (
                <li key={x.id} className={`pf-fila-dia${esta ? ' pf-esta' : ''}`}>
                  <span className="pf-t">{horaDe(x.inicio)}</span>
                  <div className="pf-txt">
                    <b>{x.titulo}</b>
                    <small>
                      Hasta las {horaDe(finDe(x))} · {IDIOMA[x.idioma] ?? x.idioma}{' '}
                      {FORMATO[x.formato] ?? x.formato}
                      {x.borrador ? ' · borrador' : ''}
                      {esta ? ' · esta función' : ''}
                    </small>
                  </div>
                  {!esta && (
                    <Link className="pf-chip" href={`${lista}/${x.id}`}>
                      Abrir
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        </Tarjeta>
      </div>
    </div>
  )
}
