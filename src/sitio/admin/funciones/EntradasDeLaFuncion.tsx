'use client'

import { toast } from '@payloadcms/ui'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

/** Un tipo de entrada en venta, como lo ve esta función */
export type TipoDeLaFuncion = {
  id: number
  nombre: string
  /** El precio en el formato de la función; `null` si no tiene */
  precio: number | null
  /** Si se ofrece solo, sin elegirlo: tiene precio, se vende ese día y no es de funciones especiales */
  corresponde: boolean
  especial: boolean
  /** "Web y mostrador", "Solo en el mostrador"… */
  dondeSeVende: string
  /** "Todos los días", "Miércoles"… */
  dias: string
}

export type EntradasDeLaFuncionProps = {
  funcion: number
  api: string
  admin: string
  /** "2D" */
  formato: string
  /** "los jueves" */
  diaDeLaSemana: string
  tipos: TipoDeLaFuncion[]
  elegidos: number[]
  puedeEditar: boolean
  /** Para quien puede vender: la Boletería abierta en esta función */
  boleteria?: string
}

const pesos = (n: number) => `$ ${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`

/**
 * Las entradas de una función (relación decidida el 23/12/2026). Automáticas: ofrece cada tipo en venta
 * con precio en su formato que se vende ese día, menos los de funciones especiales. Elegidas a mano:
 * solo las marcadas, sin mirar el día, para un estreno sin 2x1 o una función especial con su entrada.
 * Lo guarda el campo `tipos` que el módulo de entradas suma a cada función; vacío es automático.
 */
export function EntradasDeLaFuncion({
  funcion,
  api,
  admin,
  formato,
  diaDeLaSemana,
  tipos,
  elegidos,
  puedeEditar,
  boleteria,
}: EntradasDeLaFuncionProps) {
  const router = useRouter()
  const conPrecio = tipos.filter((t) => t.precio != null)
  const corresponden = conPrecio.filter((t) => t.corresponde)
  const [aMano, setAMano] = useState(elegidos.length > 0)
  const [marcados, setMarcados] = useState<number[]>(elegidos)
  const [ocupado, setOcupado] = useState(false)

  // Al volver de guardar, toma lo que quedó en la base
  const clave = elegidos.join(',')
  const [ultima, setUltima] = useState(clave)
  if (ultima !== clave) {
    setUltima(clave)
    setAMano(elegidos.length > 0)
    setMarcados(elegidos)
  }

  const quedaria = aMano ? marcados : []
  const cambio = [...quedaria].sort().join(',') !== [...elegidos].sort().join(',')

  const elegirModo = (manual: boolean) => {
    setAMano(manual)
    // Pasar a mano arranca con las que se ofrecen ahora, para sacar o sumar desde ahí
    if (manual && !marcados.length) setMarcados(corresponden.map((t) => t.id))
  }
  const marcar = (id: number) =>
    setMarcados((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]))

  const guardar = async () => {
    if (aMano && !marcados.length) {
      toast.error('Marcá al menos una entrada, o dejalas automáticas.')
      return
    }
    setOcupado(true)
    try {
      // En el orden de la lista de tipos, que es el orden en que se ofrecen
      const ids = tipos.filter((t) => quedaria.includes(t.id)).map((t) => t.id)
      const r = await fetch(`${api}/${funcion}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipos: ids }),
      })
      if (!r.ok) {
        const j = (await r.json().catch(() => ({}))) as {
          errors?: { message?: string; data?: { errors?: { message?: string }[] } }[]
        }
        toast.error(
          j.errors?.[0]?.data?.errors?.[0]?.message ??
            j.errors?.[0]?.message ??
            'No se pudieron guardar las entradas.',
        )
        return
      }
      toast.success(ids.length ? 'Entradas elegidas guardadas.' : 'Entradas automáticas.')
      router.refresh()
    } catch {
      toast.error('No se pudieron guardar las entradas.')
    } finally {
      setOcupado(false)
    }
  }

  if (!conPrecio.length)
    return (
      <p className="pf-ayuda pf-ent-vacio">
        Ningún tipo de entrada en venta tiene precio en {formato}.{' '}
        <Link className="mp-link" href={`${admin}/collections/tiposEntrada`}>
          Cargalo en Tipos de entrada
        </Link>
        .
      </p>
    )

  return (
    <div className="pf-ent">
      <div
        className="mp-modo-destacada__opciones"
        role="radiogroup"
        aria-label="Qué entradas ofrece"
      >
        <button
          type="button"
          role="radio"
          aria-checked={!aMano}
          disabled={!puedeEditar || ocupado}
          className={`mp-modo-destacada__opcion${!aMano ? ' mp-modo-destacada__opcion--elegida' : ''}`}
          onClick={() => elegirModo(false)}
        >
          Automáticas
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={aMano}
          disabled={!puedeEditar || ocupado}
          className={`mp-modo-destacada__opcion${aMano ? ' mp-modo-destacada__opcion--elegida' : ''}`}
          onClick={() => elegirModo(true)}
        >
          Elegidas a mano
        </button>
      </div>
      <p className="pf-ayuda pf-ent-ayuda">
        {aMano
          ? 'Solo las que marques, sin mirar el día: para un estreno sin 2x1 o una función especial con su entrada.'
          : `Las que tienen precio en ${formato} y se venden ${diaDeLaSemana}. Las de funciones especiales, solo si las elegís.`}
      </p>

      {aMano ? (
        <ul className="pf-lista pf-ent-lista">
          {conPrecio.map((t) => (
            <li key={t.id} className="pf-ent-fila">
              <label className="pf-ent-marca">
                <input
                  type="checkbox"
                  checked={marcados.includes(t.id)}
                  disabled={!puedeEditar || ocupado}
                  onChange={() => marcar(t.id)}
                />
                <span className="pf-txt">
                  <b>{t.nombre}</b>
                  <small>
                    {t.especial ? 'Solo para funciones especiales' : t.dias} · {t.dondeSeVende}
                  </small>
                </span>
              </label>
              <span className="pf-ent-precio">{pesos(t.precio as number)}</span>
            </li>
          ))}
        </ul>
      ) : corresponden.length ? (
        <ul className="pf-lista pf-ent-lista">
          {corresponden.map((t) => (
            <li key={t.id} className="pf-ent-fila">
              <span className="pf-txt">
                <b>{t.nombre}</b>
                <small>{t.dondeSeVende}</small>
              </span>
              <span className="pf-ent-precio">{pesos(t.precio as number)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="pf-ent-vacio">
          Ese día no se vende ninguna en {formato}. Elegilas a mano o revisá los días de cada tipo.
        </p>
      )}

      {(puedeEditar || boleteria) && (
        <div className="pf-acciones-fn">
          {puedeEditar && (
            <button
              className="pf-btn pf-btn-negro"
              type="button"
              disabled={ocupado || !cambio}
              onClick={guardar}
            >
              Guardar entradas
            </button>
          )}
          {boleteria && (
            <Link className="pf-btn pf-btn-linea" href={boleteria}>
              Vender en la boletería
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
