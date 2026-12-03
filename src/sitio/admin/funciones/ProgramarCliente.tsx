'use client'

import { toast } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { type CSSProperties, Fragment, useEffect, useMemo, useRef, useState } from 'react'

import { etiquetaSemana, lunesDe } from '../../cinevision/semana'
import {
  analizar,
  type Choque,
  finDe,
  type Nueva,
  type Ocupada,
} from '../../cinevision/superposicion'
import { sumarDias } from '../../publicidad/fechas'
import { COLORES_PELICULA } from '../GrillaFunciones'
import { Icono } from '../panel/Iconos'

export type PeliculaProgramar = {
  id: number
  titulo: string
  duracion: number
  idiomas: string[]
  formatos: string[]
  /** El día en que se cargó, `AAAA-MM-DD` */
  cargada: string
}

type Existente = Ocupada & { id: number; idioma: string; formato: string }
type Fila = { id: number; fecha: string; hora: string; idioma: string; formato: string }

const ZONA = 'America/Montevideo'
const DIAS_LARGO = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const DIAS_CORTO = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']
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
const MESES_CORTO = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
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
const diaSemana = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay()
const minutos = (hora: string) => {
  const [h, m] = hora.split(':').map(Number)
  return h * 60 + m
}
const hhmm = (m: number) => {
  const x = ((m % 1440) + 1440) % 1440
  return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`
}
const fechaLarga = (iso: string) => {
  const d = DIAS_LARGO[diaSemana(iso)]
  return `${d.charAt(0).toUpperCase()}${d.slice(1)} ${Number(iso.slice(8, 10))} de ${MESES[Number(iso.slice(5, 7)) - 1]}`
}
const duracionTxt = (m: number) =>
  m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`
const sinTildes = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`
const colorDe = (id: number | string) => COLORES_PELICULA[Number(id) % COLORES_PELICULA.length]
const diasEntre = (a: string, b: string) =>
  Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86_400_000)

function cargadaTxt(iso: string, hoy: string) {
  const d = diasEntre(iso, hoy)
  if (d === 0) return 'Cargada hoy'
  if (d === 1) return 'Cargada ayer'
  const anio = iso.slice(0, 4) !== hoy.slice(0, 4) ? ` ${iso.slice(0, 4)}` : ''
  return `Cargada el ${Number(iso.slice(8, 10))} ${MESES_CORTO[Number(iso.slice(5, 7)) - 1]}${anio}`
}

const esNueva = (x: Ocupada | Nueva): x is Nueva => 'hora' in x
const rango = (x: { inicio: number; duracion: number }) =>
  `de ${horaDe(x.inicio)} a ${horaDe(finDe(x))}`

/** Un tramo de la vista previa: una función ya creada o una nueva */
type Tramo = {
  clave: string
  inicio: number
  duracion: number
  hora: string
  titulo: string
  pelicula: number | string
  nueva: boolean
  choca: boolean
  borrador: boolean
  fila?: number
}

/** Acomoda los tramos en renglones para que no se pisen */
function apilar(tramos: Tramo[]) {
  const finales: number[] = []
  ;[...tramos]
    .sort((a, b) => minutos(a.hora) - minutos(b.hora) || Number(a.nueva) - Number(b.nueva))
    .forEach((t) => {
      const s = minutos(t.hora)
      let k = finales.findIndex((e) => e <= s)
      if (k < 0) {
        k = finales.length
        finales.push(0)
      }
      finales[k] = s + t.duracion
      t.fila = k
    })
  return Math.max(1, finales.length)
}

export function ProgramarCliente({
  peliculas,
  existentes,
  hoy,
  semanas,
  api,
  admin,
  inicial,
}: {
  peliculas: PeliculaProgramar[]
  existentes: Existente[]
  hoy: string
  semanas: string[]
  api: string
  admin: string
  inicial: {
    pelicula?: number
    copiar?: string
    duplicar?: { desde: string; hora: string; idioma: string; formato: string }
  }
}) {
  const router = useRouter()
  const [peliId, setPeliId] = useState<number | undefined>(inicial.pelicula ?? peliculas[0]?.id)
  const peli = peliculas.find((p) => p.id === peliId)
  const [busca, setBusca] = useState('')
  // Cada tarjeta se puede plegar, como en el boceto
  const [plegadas, setPlegadas] = useState<Record<string, boolean>>({})
  const plegable = (k: string) => `pf-tarjeta pf-plegable${plegadas[k] ? ' pf-plegada' : ''}`
  const botonPlegar = (k: string, titulo: string) => (
    <button
      type="button"
      className="pf-mini pf-plegar"
      aria-expanded={!plegadas[k]}
      aria-label={plegadas[k] ? `Mostrar ${titulo}` : `Plegar ${titulo}`}
      onClick={() => setPlegadas((x) => ({ ...x, [k]: !x[k] }))}
    >
      <Icono nombre="abajo" />
    </button>
  )
  // Cada fila con su número, el mismo en el servidor y en el navegador: la primera es la 0
  const siguiente = useRef(inicial.duplicar ? 6 : 1)
  const nuevaFila = (d: Omit<Fila, 'id'> & { id?: number }): Fila => ({
    ...d,
    id: siguiente.current++,
  })
  const [filas, setFilas] = useState<Fila[]>(() => {
    if (!peli) return []
    const idioma = (x?: string) => (x && peli.idiomas.includes(x) ? x : (peli.idiomas[0] ?? ''))
    const formato = (x?: string) => (x && peli.formatos.includes(x) ? x : (peli.formatos[0] ?? ''))
    const d = inicial.duplicar
    if (d) {
      return [1, 2, 3, 4, 5, 6].map((k) => ({
        id: k - 1,
        fecha: sumarDias(d.desde, k),
        hora: d.hora,
        idioma: idioma(d.idioma),
        formato: formato(d.formato),
      }))
    }
    return [
      { id: 0, fecha: sumarDias(hoy, 1), hora: '19:00', idioma: idioma(), formato: formato() },
    ]
  })
  const [creando, setCreando] = useState(false)
  const enfocar = useRef<string | null>(null)

  useEffect(() => {
    if (!enfocar.current) return
    document.querySelector<HTMLElement>(enfocar.current)?.focus()
    enfocar.current = null
  })

  // Copiar una semana: si se llegó con una semana, se copia esa o se le copia la última con funciones
  const deSemana = (lunes: string) => {
    const desde = Date.parse(`${lunes}T00:00:00-03:00`)
    const hasta = Date.parse(`${sumarDias(lunes, 7)}T00:00:00-03:00`)
    return existentes.filter((f) => f.inicio >= desde && f.inicio < hasta).length
  }
  const [copia, setCopia] = useState(() => {
    const base = lunesDe(inicial.copiar ?? hoy)
    if (deSemana(base)) {
      return { desde: base, a: semanas.find((s) => s > base && !deSemana(s)) ?? sumarDias(base, 7) }
    }
    return {
      a: base,
      desde: [...semanas].reverse().find((s) => s < base && deSemana(s)) ?? sumarDias(base, -7),
    }
  })
  const [repetir, setRepetir] = useState(false)
  const [veces, setVeces] = useState(2)
  const [copiando, setCopiando] = useState(false)

  useEffect(() => {
    if (inicial.copiar) document.getElementById('pf-copiar')?.scrollIntoView({ block: 'start' })
  }, [inicial.copiar])

  const an = useMemo(
    () => (peli ? analizar(filas, peli, existentes) : null),
    [filas, peli, existentes],
  )

  const listaPelis = peliculas.filter(
    (p) => !busca.trim() || sinTildes(p.titulo).includes(sinTildes(busca.trim())),
  )

  const elegir = (id: number) => {
    const p = peliculas.find((x) => x.id === id)
    if (!p) return
    setPeliId(id)
    setFilas((fs) =>
      fs.map((f) => ({
        ...f,
        idioma: p.idiomas.includes(f.idioma) ? f.idioma : (p.idiomas[0] ?? ''),
        formato: p.formatos.includes(f.formato) ? f.formato : (p.formatos[0] ?? ''),
      })),
    )
  }
  const cambiar = (id: number, campo: keyof Omit<Fila, 'id'>, valor: string) =>
    setFilas((fs) => fs.map((f) => (f.id === id ? { ...f, [campo]: valor } : f)))
  const agregar = () => {
    if (!peli) return
    const ult = filas[filas.length - 1]
    const nueva = ult
      ? nuevaFila({ ...ult, fecha: ult.fecha ? sumarDias(ult.fecha, 1) : '' })
      : nuevaFila({
          fecha: sumarDias(hoy, 1),
          hora: '19:00',
          idioma: peli.idiomas[0] ?? '',
          formato: peli.formatos[0] ?? '',
        })
    enfocar.current = `[data-fila="${nueva.id}"] .pf-c-fecha`
    setFilas((fs) => [...fs, nueva])
  }
  // Otra función el mismo día, cuando termina esta y quince minutos después, redondeado a cinco
  const duplicar = (id: number) => {
    if (!peli) return
    const i = filas.findIndex((f) => f.id === id)
    const f = filas[i]
    let { fecha, hora } = f
    if (f.hora) {
      const m = Math.ceil((minutos(f.hora) + peli.duracion + 15) / 5) * 5
      hora = hhmm(m)
      if (m >= 1440 && fecha) fecha = sumarDias(fecha, 1)
    }
    const nueva = nuevaFila({ ...f, fecha, hora })
    enfocar.current = `[data-fila="${nueva.id}"] .pf-c-hora`
    setFilas((fs) => [...fs.slice(0, i + 1), nueva, ...fs.slice(i + 1)])
  }
  const quitar = (id: number) => {
    const i = filas.findIndex((f) => f.id === id)
    const resto = filas.filter((f) => f.id !== id)
    const sig = resto[Math.min(i, resto.length - 1)]
    enfocar.current = sig ? `[data-fila="${sig.id}"] .pf-c-quitar` : '#pf-agregar'
    setFilas(resto)
  }

  const tituloDe = (x: Ocupada | Nueva) => (esNueva(x) ? (peli?.titulo ?? '') : x.titulo)
  const otraTxt = (a: Nueva, c: Choque) => {
    const dia = diaDe(c.con.inicio)
    const otroDia =
      dia !== a.fecha ? ` del ${DIAS_LARGO[diaSemana(dia)]} ${Number(dia.slice(8, 10))}` : ''
    return `${c.nueva ? 'otra función nueva de ' : ''}${tituloDe(c.con)}${otroDia} ${rango(c.con)}`
  }
  const avisoCorto = (a: Nueva, choques: Choque[]) => {
    const c = choques[0]
    if (c.igual)
      return c.nueva
        ? 'Está repetida en otra fila.'
        : 'Esta función ya está creada: no se va a repetir.'
    const mas = choques.length > 1 ? ` y ${choques.length - 1} más` : ''
    return `Se superpone con ${otraTxt(a, c)}${mas}.`
  }

  const crear = async () => {
    if (!peli || !an?.aCrear.length || creando) return
    setCreando(true)
    try {
      const respuesta = await fetch(`${api}/programar`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pelicula: peli.id,
          funciones: an.aCrear.map(({ fecha, hora, idioma, formato }) => ({
            fecha,
            hora,
            idioma,
            formato,
          })),
        }),
      })
      const cuerpo = (await respuesta.json().catch(() => ({}))) as {
        creadas?: number
        borradores?: number
        errores?: string[]
        error?: string
      }
      if (!respuesta.ok) {
        toast.error(cuerpo.error ?? 'No se pudieron crear las funciones.')
        return
      }
      const n = cuerpo.creadas ?? 0
      const b = cuerpo.borradores ?? 0
      if (!n) {
        toast.error(cuerpo.errores?.[0] ?? 'No se creó ninguna función.')
        return
      }
      toast.success(
        b
          ? `Se ${n === 1 ? 'creó 1 función' : `crearon ${n} funciones`} de ${peli.titulo}: ${plural(n - b, 'publicada', 'publicadas')} y ${b} en borrador porque se ${b === 1 ? 'superpone' : 'superponen'}.`
          : `Listo: ${n === 1 ? 'se creó y publicó 1 función' : `se crearon y publicaron ${n} funciones`} de ${peli.titulo}.`,
      )
      if (cuerpo.errores?.length)
        toast.error(
          `${plural(cuerpo.errores.length, 'función no se pudo crear', 'funciones no se pudieron crear')}: ${cuerpo.errores[0]}`,
        )
      const primera = [...an.aCrear].sort((x, y) => x.inicio - y.inicio)[0]
      router.push(`${admin}/collections/funciones?semana=${lunesDe(primera.fecha)}`)
      router.refresh()
    } catch {
      toast.error('No se pudieron crear las funciones.')
    } finally {
      setCreando(false)
    }
  }

  const copiar = async () => {
    setCopiando(true)
    try {
      const respuesta = await fetch(`${api}/copiar-semana`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          desde: copia.desde,
          semana: copia.a,
          veces: repetir ? veces + 1 : 1,
        }),
      })
      const cuerpo = (await respuesta.json().catch(() => ({}))) as {
        creadas?: number
        borradores?: number
        omitidas?: number
        error?: string
      }
      if (!respuesta.ok) {
        toast.error(cuerpo.error ?? 'No se pudo copiar la semana.')
        return
      }
      const omitidas = cuerpo.omitidas
        ? ` (${cuerpo.omitidas} ya existían o no se pudieron copiar)`
        : ''
      const borradores = cuerpo.borradores
        ? `, ${cuerpo.borradores} en borrador porque se superponen`
        : ''
      toast.success(
        cuerpo.creadas
          ? `Listo: se copiaron ${plural(cuerpo.creadas, 'función', 'funciones')}${borradores}${omitidas}.`
          : `No había funciones nuevas para copiar${omitidas}.`,
      )
      router.push(`${admin}/collections/funciones?semana=${copia.a}`)
      router.refresh()
    } catch {
      toast.error('No se pudo copiar la semana.')
    } finally {
      setCopiando(false)
    }
  }

  const cuantas = repetir ? veces + 1 : 1
  const nCopia = deSemana(copia.desde)
  const resumenCopia =
    copia.desde === copia.a
      ? 'Elegí dos semanas distintas.'
      : !nCopia
        ? 'Esa semana no tiene funciones para copiar.'
        : `Se copian ${plural(nCopia, 'función', 'funciones')} a ${plural(cuantas, 'semana', 'semanas')}. Las que ya existen se saltean.`
  const semanaTxt = (s: string) => etiquetaSemana(s).replace(/^Semana/, 'semana')

  if (!peliculas.length || !peli || !an) {
    return (
      <div className="gutter--left gutter--right pf">
        <header className="list-header">
          <h1 className="list-header__title">Programar funciones</h1>
        </header>
        <section className="pf-tarjeta pf-vacio">
          <p>
            <b>Todavía no hay películas cargadas.</b>
            Cargá la película primero y después programás sus funciones.
          </p>
          <a className="pf-btn pf-btn-negro" href={`${admin}/collections/peliculas/create`}>
            <Icono nombre="mas" />
            Nueva película
          </a>
        </section>
      </div>
    )
  }

  // Vista previa: cada día con las nuevas y las que ya están
  const chocadas = new Set<number | string>()
  an.choques.forEach((lista) => lista.forEach((c) => !c.nueva && chocadas.add(c.con.id)))
  const fechas = [...new Set(an.completas.map((a) => a.fecha))].sort()
  const dias = fechas.map((iso) => {
    const viejas: Tramo[] = existentes
      .filter((f) => diaDe(f.inicio) === iso)
      .map((f) => ({
        clave: `v${f.id}`,
        inicio: f.inicio,
        duracion: f.duracion,
        hora: horaDe(f.inicio),
        titulo: f.titulo,
        pelicula: f.pelicula,
        nueva: false,
        choca: chocadas.has(f.id),
        borrador: f.borrador,
      }))
    const nuevas: Tramo[] = an.completas
      .filter((a) => a.fecha === iso)
      .sort((x, y) => x.inicio - y.inicio)
      .map((a) => ({
        clave: `n${a.id}`,
        inicio: a.inicio,
        duracion: a.duracion,
        hora: a.hora,
        titulo: peli.titulo,
        pelicula: peli.id,
        nueva: true,
        choca: Boolean(an.choques.get(a.id)?.length),
        borrador: false,
      }))
    return { iso, viejas, nuevas, tramos: [...viejas, ...nuevas] }
  })
  let m0 = 14 * 60
  let m1 = 24 * 60
  dias.forEach((d) =>
    d.tramos.forEach((t) => {
      m0 = Math.min(m0, minutos(t.hora))
      m1 = Math.max(m1, minutos(t.hora) + t.duracion)
    }),
  )
  const h0 = Math.floor(m0 / 60)
  const h1 = Math.min(30, Math.ceil(m1 / 60))
  const total = (h1 - h0) * 60
  const pos = (m: number) => ((m - h0 * 60) / total) * 100
  const estadoTxt = (t: Tramo) =>
    t.nueva
      ? t.choca
        ? 'nueva, se superpone'
        : 'nueva'
      : t.choca
        ? 'ya creada, se superpone con una nueva'
        : t.borrador
          ? 'ya creada, en borrador'
          : 'ya creada'
  const n = an.aCrear.length
  const nc = an.conChoque
  const nb = an.enBorrador.size

  return (
    <div className="gutter--left gutter--right pf">
      <header className="list-header">
        <h1 className="list-header__title">Programar funciones</h1>
      </header>
      <p className="pf-bajada">
        Elegí la película y sumá una fila por cada función, con su fecha y su hora. Abajo las ves
        junto a las que ya están creadas.
      </p>

      <div className="pf-prog">
        <section className={plegable('peli')} aria-labelledby="pf-t-peli">
          <div className="pf-t-cab">
            <h2 className="pf-t-tit" id="pf-t-peli">
              Película
            </h2>
            <p className="pf-ayuda">
              {busca.trim()
                ? `${listaPelis.length} de ${peliculas.length}`
                : plural(peliculas.length, 'película', 'películas')}
            </p>
            {botonPlegar('peli', 'Película')}
          </div>
          <div className="pf-buscar">
            <Icono nombre="lupa" />
            <input
              className="pf-entrada"
              type="search"
              placeholder="Buscar película"
              aria-label="Buscar película"
              autoComplete="off"
              spellCheck={false}
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
          <div className="pf-pelis" role="radiogroup" aria-labelledby="pf-t-peli">
            {listaPelis.length ? (
              listaPelis.map((p) => (
                <label key={p.id} className={`pf-peli${p.id === peliId ? ' pf-elegida' : ''}`}>
                  <input
                    className="pf-sr"
                    type="radio"
                    name="pf-peli"
                    value={p.id}
                    checked={p.id === peliId}
                    onChange={() => elegir(p.id)}
                  />
                  <span
                    className="pf-afichito"
                    style={{ '--c': colorDe(p.id) } as CSSProperties}
                    aria-hidden="true"
                  >
                    {p.titulo.charAt(0)}
                  </span>
                  <span className="pf-peli-txt">
                    <b>{p.titulo}</b>
                    <small>
                      {cargadaTxt(p.cargada, hoy)} · {duracionTxt(p.duracion)}
                    </small>
                  </span>
                  <Icono nombre="check" />
                </label>
              ))
            ) : (
              <p className="pf-pelis-vacio">No hay ninguna película con «{busca.trim()}».</p>
            )}
          </div>
          <p className="pf-pelis-pie">Arriba, las últimas que se cargaron.</p>
        </section>

        <section className={plegable('filas')} aria-labelledby="pf-t-filas">
          <div className="pf-t-cab">
            <div>
              <h2 className="pf-t-tit" id="pf-t-filas">
                Funciones de {peli.titulo}
              </h2>
              <p className="pf-ayuda">
                Dura {duracionTxt(peli.duracion)}. Se puede dar{' '}
                {peli.idiomas.map((x) => (IDIOMA[x] ?? x).toLowerCase()).join(' y ')}, en{' '}
                {peli.formatos.map((x) => FORMATO[x] ?? x).join(' y ')}.
              </p>
            </div>
            {botonPlegar('filas', `Funciones de ${peli.titulo}`)}
          </div>
          <div className="pf-filas-zona">
            {filas.length > 0 && (
              <div className="pf-filas-cab" aria-hidden="true">
                <span>Fecha</span>
                <span>Hora</span>
                <span>Idioma</span>
                <span>Formato</span>
              </div>
            )}
            <div className="pf-filas">
              {filas.length ? (
                filas.map((f, i) => {
                  const choques = an.choques.get(f.id) ?? []
                  const falta = !f.fecha || !f.hora
                  const nueva = an.completas.find((a) => a.id === f.id)
                  const aviso = falta
                    ? `Completá la ${f.fecha ? 'hora' : 'fecha'} para sumarla.`
                    : nueva && choques.length
                      ? avisoCorto(nueva, choques)
                      : ''
                  return (
                    <div
                      key={f.id}
                      className={`pf-fila${choques.length ? ' pf-choca' : ''}`}
                      data-fila={f.id}
                      role="group"
                      aria-label={`Función ${i + 1}`}
                    >
                      <span className="pf-dia pf-c-dia" aria-hidden="true">
                        {f.fecha ? DIAS_CORTO[diaSemana(f.fecha)] : '·'}
                      </span>
                      <input
                        className="pf-entrada pf-c-fecha"
                        type="date"
                        value={f.fecha}
                        min={hoy}
                        aria-label="Fecha"
                        aria-describedby={aviso ? `pf-aviso-${f.id}` : undefined}
                        onChange={(e) => cambiar(f.id, 'fecha', e.target.value)}
                      />
                      <input
                        className="pf-entrada pf-c-hora"
                        type="time"
                        value={f.hora}
                        aria-label="Hora"
                        aria-describedby={aviso ? `pf-aviso-${f.id}` : undefined}
                        onChange={(e) => cambiar(f.id, 'hora', e.target.value)}
                      />
                      <select
                        className="pf-entrada pf-c-idioma"
                        aria-label="Idioma"
                        value={f.idioma}
                        onChange={(e) => cambiar(f.id, 'idioma', e.target.value)}
                      >
                        {peli.idiomas.map((x) => (
                          <option key={x} value={x}>
                            {IDIOMA[x] ?? x}
                          </option>
                        ))}
                      </select>
                      <select
                        className="pf-entrada pf-c-formato"
                        aria-label="Formato"
                        value={f.formato}
                        onChange={(e) => cambiar(f.id, 'formato', e.target.value)}
                      >
                        {peli.formatos.map((x) => (
                          <option key={x} value={x}>
                            {FORMATO[x] ?? x}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="pf-mini pf-c-dup"
                        title="Otra función el mismo día"
                        aria-label="Sumar otra función el mismo día, después de esta"
                        onClick={() => duplicar(f.id)}
                      >
                        <Icono nombre="copiar" />
                      </button>
                      <button
                        type="button"
                        className="pf-mini pf-c-quitar"
                        title="Quitar"
                        aria-label="Quitar esta función"
                        onClick={() => quitar(f.id)}
                      >
                        <Icono nombre="x" />
                      </button>
                      {aviso && (
                        <p
                          className={`pf-fila-aviso pf-c-aviso${falta ? ' pf-falta' : ''}`}
                          id={`pf-aviso-${f.id}`}
                        >
                          <Icono nombre="alerta" />
                          <span>{aviso}</span>
                        </p>
                      )}
                    </div>
                  )
                })
              ) : (
                <p className="pf-filas-vacio">
                  Todavía no hay funciones nuevas. Tocá «Agregar función» para sumar la primera.
                </p>
              )}
            </div>
          </div>
          <div className="pf-filas-acciones">
            <button className="pf-agregar" type="button" id="pf-agregar" onClick={agregar}>
              <Icono nombre="mas" />
              Agregar función
            </button>
            <p className="pf-ayuda">
              Suma el día siguiente a la misma hora. Después cambiás lo que quieras en cada fila.
            </p>
          </div>
        </section>
      </div>

      <section className={`${plegable('previa')} pf-previa`} aria-labelledby="pf-t-previa">
        <div className="pf-previa-cab">
          <div>
            <h2 className="pf-t-tit" id="pf-t-previa">
              Vista previa
            </h2>
            <p className="pf-regla">
              Cinevisión tiene una sala: se marca en rojo cualquier función que se cruce con otra.
            </p>
          </div>
          <p className="pf-leyenda" aria-hidden="true">
            <span>
              <i className="pf-l-nueva" />
              Nueva
            </span>
            <span>
              <i />
              Ya creada
            </span>
            <span>
              <i className="pf-l-choca" />
              Se superpone
            </span>
          </p>
          {botonPlegar('previa', 'Vista previa')}
        </div>
        <p className="pf-total" aria-live="polite">
          <b>{n}</b>
          <span>
            {n === 1 ? 'función nueva' : 'funciones nuevas'}
            {nc > 0 && (
              <>
                {' · '}
                <span className="pf-mal">{plural(nc, 'se superpone', 'se superponen')}</span>
              </>
            )}
          </span>
        </p>
        <div className="pf-dias">
          {!dias.length ? (
            <p className="pf-previa-vacia">
              Cuando sumes funciones, acá las vas a ver junto a las que ya están creadas.
            </p>
          ) : (
            dias.map((d) => {
              const renglones = apilar(d.tramos)
              const alertas: { clave: string; a: Nueva; c: Choque }[] = []
              const vistos = new Set<string>()
              an.completas
                .filter((a) => a.fecha === d.iso)
                .forEach((a) =>
                  (an.choques.get(a.id) ?? []).forEach((c) => {
                    const k = c.nueva ? [a.id, c.con.id].sort().join('-') : `${a.id}-v${c.con.id}`
                    if (vistos.has(k)) return
                    vistos.add(k)
                    alertas.push({ clave: k, a, c })
                  }),
                )
              const nn = d.nuevas.length
              const nv = d.viejas.length
              const ncd = d.nuevas.filter((t) => t.choca).length
              const horas = []
              for (let h = h0; h <= h1; h++) horas.push(h)
              return (
                <section key={d.iso} className="pf-dia-tl" aria-label={fechaLarga(d.iso)}>
                  <div className="pf-dia-tl-cab">
                    <h3>{fechaLarga(d.iso)}</h3>
                    <small>
                      {plural(nn, 'nueva', 'nuevas')} ·{' '}
                      {nv ? `${nv} ya ${nv === 1 ? 'creada' : 'creadas'}` : 'ninguna creada'}
                      {ncd > 0 && (
                        <>
                          {' · '}
                          <span className="pf-mal">
                            {plural(ncd, 'se superpone', 'se superponen')}
                          </span>
                        </>
                      )}
                    </small>
                  </div>
                  <div className="pf-tl-scroll">
                    <div className="pf-tl">
                      <div className="pf-tl-horas" aria-hidden="true">
                        {horas.map((h) => (
                          <span key={h} style={{ left: `${pos(h * 60).toFixed(3)}%` }}>
                            {String(h % 24).padStart(2, '0')}
                          </span>
                        ))}
                      </div>
                      <ul
                        className="pf-tl-pista"
                        style={{ '--filas': renglones, '--horas': h1 - h0 } as CSSProperties}
                        aria-label="Funciones del día"
                      >
                        {d.tramos.map((t) => {
                          const x = pos(minutos(t.hora))
                          const w = Math.min((t.duracion / total) * 100, 100 - x)
                          return (
                            <li
                              key={t.clave}
                              className={`pf-tl-fn${t.nueva ? ' pf-nueva' : ''}${t.choca ? ' pf-choca' : ''}${t.borrador ? ' pf-borrador' : ''}`}
                              style={
                                {
                                  '--x': `${x.toFixed(3)}%`,
                                  '--w': `${w.toFixed(3)}%`,
                                  '--fila': t.fila,
                                  '--c': colorDe(t.pelicula),
                                } as CSSProperties
                              }
                            >
                              <b>{t.hora}</b>
                              <span>{t.titulo}</span>
                              <span className="pf-sr">
                                {' '}
                                {rango(t)}, {estadoTxt(t)}
                              </span>
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  </div>
                  <ul className="pf-agenda">
                    {[...d.tramos]
                      .sort((a, b) => minutos(a.hora) - minutos(b.hora))
                      .map((t) => (
                        <li
                          key={t.clave}
                          className={`pf-ag-fn${t.nueva ? ' pf-nueva' : ''}${t.choca ? ' pf-choca' : ''}${t.borrador ? ' pf-borrador' : ''}`}
                          style={{ '--c': colorDe(t.pelicula) } as CSSProperties}
                        >
                          <b>{t.hora}</b>
                          <span className="pf-ag-tit">{t.titulo}</span>
                          <small>hasta {horaDe(finDe(t))}</small>
                          <span className="pf-sr">, {estadoTxt(t)}</span>
                        </li>
                      ))}
                  </ul>
                  {alertas.length > 0 && (
                    <ul className="pf-alertas">
                      {alertas.map(({ clave, a, c }) => (
                        <li key={clave} className="pf-alerta">
                          <Icono nombre="alerta" />
                          <span>
                            <b>{peli.titulo}</b> {rango(a)}{' '}
                            {c.igual
                              ? c.nueva
                                ? 'está dos veces: se crea una sola.'
                                : 'ya está creada: no se va a repetir.'
                              : `se superpone con ${otraTxt(a, c)}.`}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )
            })
          )}
        </div>
        <div className="pf-previa-pie">
          <p className={nb ? 'pf-mal' : undefined}>
            {nb
              ? nb === 1
                ? 'Hay 1 función que se superpone: se crea como borrador y no se publica hasta que la corrijas.'
                : `Hay ${nb} funciones que se superponen: se crean como borrador y no se publican hasta que las corrijas.`
              : 'Las funciones que ya existen no se repiten.'}
          </p>
          <button
            className="pf-btn pf-btn-negro pf-btn-flecha"
            type="button"
            disabled={!n || creando}
            onClick={crear}
          >
            <span>
              {creando
                ? 'Creando…'
                : n
                  ? `Crear ${plural(n, 'función', 'funciones')}`
                  : 'Nada para crear'}
            </span>
            <span className="pf-circ" aria-hidden="true">
              <Icono nombre="check" />
            </span>
          </button>
        </div>
      </section>

      <section className={plegable('copiar')} id="pf-copiar" aria-labelledby="pf-t-copiar">
        <div className="pf-t-cab">
          <h2 className="pf-t-tit" id="pf-t-copiar">
            Copiar una semana
          </h2>
          <p className="pf-ayuda">Cualquier semana, no solo la anterior</p>
          {botonPlegar('copiar', 'Copiar una semana')}
        </div>
        <div className="pf-copiar-fila">
          <div className="pf-campo">
            <label className="pf-etiqueta" htmlFor="pf-c-desde">
              Copiar las funciones de la
            </label>
            <select
              className="pf-entrada"
              id="pf-c-desde"
              value={copia.desde}
              onChange={(e) => setCopia((c) => ({ ...c, desde: e.target.value }))}
            >
              {[...new Set([...semanas, copia.desde])].sort().map((s) => {
                const k = deSemana(s)
                return (
                  <option key={s} value={s}>
                    {semanaTxt(s)} · {k ? plural(k, 'función', 'funciones') : 'vacía'}
                  </option>
                )
              })}
            </select>
          </div>
          <div className="pf-campo">
            <label className="pf-etiqueta" htmlFor="pf-c-a">
              A la
            </label>
            <select
              className="pf-entrada"
              id="pf-c-a"
              value={copia.a}
              onChange={(e) => setCopia((c) => ({ ...c, a: e.target.value }))}
            >
              {[...new Set([...semanas, copia.a])].sort().map((s) => (
                <option key={s} value={s}>
                  {semanaTxt(s)}
                </option>
              ))}
            </select>
          </div>
          <button
            className="pf-btn pf-btn-linea"
            type="button"
            disabled={copia.desde === copia.a || !nCopia || copiando}
            onClick={copiar}
          >
            <Icono nombre="copiar" />
            {copiando ? 'Copiando…' : 'Copiar'}
          </button>
        </div>
        <div className="pf-repetir">
          <input
            type="checkbox"
            id="pf-c-repetir"
            checked={repetir}
            onChange={(e) => setRepetir(e.target.checked)}
          />
          <label htmlFor="pf-c-repetir">Repetir también en las semanas siguientes:</label>
          <Fragment>
            <label className="pf-sr" htmlFor="pf-c-veces">
              Cuántas semanas más
            </label>
            <input
              className="pf-entrada"
              type="number"
              id="pf-c-veces"
              min={1}
              max={4}
              value={veces}
              disabled={!repetir}
              onChange={(e) => setVeces(Math.max(1, Math.min(4, Number(e.target.value) || 1)))}
            />
          </Fragment>
        </div>
        <p className="pf-resumen">{resumenCopia}</p>
      </section>
    </div>
  )
}
