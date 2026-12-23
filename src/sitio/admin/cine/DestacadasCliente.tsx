'use client'

import { toast, useAuth, useConfig } from '@payloadcms/ui'
import type { DefaultCellComponentProps } from 'payload'
import { useRouter } from 'next/navigation'
import { useEffect, useState, useSyncExternalStore } from 'react'

import { tienePermiso, type UsuarioConPermisos } from '@/base/permisos/permisos'
import { ColumnasFijas } from '../destacada/Columnas'

const MAX = 3
type Id = number
type Estado = { cartelera: Id[]; elegidas: Id[]; salen: Id[] }

// La franja sabe qué sale en el Inicio y las estrellas de cada fila lo leen, para que cambien juntas
let estado: Estado = { cartelera: [], elegidas: [], salen: [] }
const avisar = new Set<() => void>()
function anotar(nuevo: Estado) {
  if (JSON.stringify(nuevo) === JSON.stringify(estado)) return
  estado = nuevo
  avisar.forEach((f) => f())
}
const VACIO: Estado = { cartelera: [], elegidas: [], salen: [] }
function useEstado() {
  return useSyncExternalStore(
    (f) => {
      avisar.add(f)
      return () => avisar.delete(f)
    },
    () => estado,
    () => VACIO,
  )
}

function useGuardar() {
  const {
    config: { routes, serverURL },
  } = useConfig()
  const router = useRouter()
  const [enviando, setEnviando] = useState(false)
  const guardar = async (ids: Id[]) => {
    setEnviando(true)
    try {
      const r = await fetch(`${serverURL ?? ''}${routes.api}/peliculas/destacadas`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids }),
      })
      if (!r.ok) {
        const { error } = (await r.json().catch(() => ({}))) as { error?: string }
        throw new Error(error ?? 'No se pudieron cambiar las destacadas.')
      }
      router.refresh()
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setEnviando(false)
    }
  }
  return { guardar, enviando }
}

function usePuede() {
  const { user } = useAuth()
  return tienePermiso(user as unknown as UsuarioConPermisos, 'cinevision', 'publicar')
}

const ESTRELLA =
  'M12 2.6l2.85 5.8 6.4.93-4.63 4.5 1.1 6.37L12 17.2l-5.72 3l1.1-6.37-4.63-4.5 6.4-.93z'

type Props = {
  cartelera: { id: Id; titulo: string }[]
  elegidas: Id[]
  salen: Id[]
}

/**
 * Entre el buscador y los filtros de Películas, las 3 que salen primero en el bloque de Cinevisión del Inicio
 * (boceto del 23/12/2026): Automática (las de la función más próxima) o Elegidas a mano, en orden.
 */
export function DestacadasCliente({ cartelera, elegidas, salen }: Props) {
  const puede = usePuede()
  const { guardar, enviando } = useGuardar()
  useEffect(
    () => anotar({ cartelera: cartelera.map((c) => c.id), elegidas, salen }),
    [cartelera, elegidas, salen],
  )
  const aMano = elegidas.length > 0
  const titulo = (id: Id) => cartelera.find((c) => c.id === id)?.titulo ?? ''
  const mover = (i: number, a: number) => {
    const ids = [...elegidas]
    ;[ids[i], ids[a]] = [ids[a], ids[i]]
    void guardar(ids)
  }
  const nombres = salen.map((id) => <b key={id}>{titulo(id)}</b>)
  const lista = nombres.flatMap((n, i) => [
    i === 0 ? null : i === nombres.length - 1 ? ' y ' : ', ',
    n,
  ])

  return (
    <div className="mp-modo-destacada">
      <ColumnasFijas
        fijas={['inicio', 'codigo', 'titulo', 'createdAt', 'funcionesProximas', 'estado']}
        // El ID de Payload (el número solo) se apaga: ya está con su letra en la columna ID
        fuera={['_status', 'id', 'updatedAt']}
      />
      <span className="mp-modo-destacada__titulo">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d={ESTRELLA} />
        </svg>
        Destacadas en el Inicio
      </span>
      <div
        className="mp-modo-destacada__opciones"
        role="radiogroup"
        aria-label="Cómo se eligen las destacadas"
      >
        <button
          type="button"
          role="radio"
          aria-checked={!aMano}
          disabled={!puede || enviando}
          className={`mp-modo-destacada__opcion${!aMano ? ' mp-modo-destacada__opcion--elegida' : ''}`}
          onClick={() => {
            if (aMano) void guardar([])
          }}
        >
          Automática
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={aMano}
          disabled={!puede || enviando || !salen.length}
          className={`mp-modo-destacada__opcion${aMano ? ' mp-modo-destacada__opcion--elegida' : ''}`}
          // Pasar a mano fija las que están saliendo ahora
          onClick={() => {
            if (!aMano) void guardar(salen)
          }}
        >
          Elegidas a mano
        </button>
      </div>
      {aMano ? (
        <>
          <ol className="mp-destacadas">
            {elegidas.map((id, i) => (
              <li key={id} className="mp-destacadas__una">
                <span className="mp-destacadas__n">{i + 1}</span>
                {titulo(id)}
                <span className="mp-destacadas__botones">
                  <button
                    type="button"
                    aria-label={`Subir ${titulo(id)}`}
                    title="Subir"
                    disabled={!puede || enviando || i === 0}
                    onClick={() => mover(i, i - 1)}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    aria-label={`Bajar ${titulo(id)}`}
                    title="Bajar"
                    disabled={!puede || enviando || i === elegidas.length - 1}
                    onClick={() => mover(i, i + 1)}
                  >
                    →
                  </button>
                  <button
                    type="button"
                    aria-label={`Sacar ${titulo(id)}`}
                    title="Sacar"
                    disabled={!puede || enviando}
                    onClick={() => void guardar(elegidas.filter((e) => e !== id))}
                  >
                    ✕
                  </button>
                </span>
              </li>
            ))}
          </ol>
          <p className="mp-modo-destacada__texto mp-modo-destacada__texto--abajo">
            Salen primero, en este orden. Las demás de la cartelera siguen después, por la función
            más próxima.
            {elegidas.length < MAX && cartelera.length > elegidas.length
              ? ` Tocá una estrella vacía para sumar otra (hasta ${MAX}).`
              : ''}
          </p>
        </>
      ) : (
        <p className="mp-modo-destacada__texto">
          {salen.length ? (
            <>
              Salen primero {salen.length === 1 ? 'la de' : `las ${salen.length} con`} la función
              más próxima: {lista}. Las estrellas las siguen solas.
            </>
          ) : (
            'Todavía no hay películas con funciones esta semana.'
          )}
        </p>
      )}
    </div>
  )
}

/**
 * La columna de la estrella: amarilla y con su número en las elegidas, amarilla suave en las que salen solas,
 * vacía en las demás de la cartelera y apagada en las que no tienen funciones esta semana.
 */
export function EstrellaCine({ rowData }: DefaultCellComponentProps) {
  const puede = usePuede()
  const { guardar, enviando } = useGuardar()
  const { cartelera, elegidas, salen } = useEstado()
  const fila = rowData as { id: Id; _status?: string }
  const id = Number(fila.id)
  const n = salen.indexOf(id) + 1
  const elegida = elegidas.includes(id)
  const enCartel = cartelera.includes(id)
  const llenas = elegidas.length >= MAX

  const titulo = !enCartel
    ? fila._status === 'draft'
      ? 'Un borrador no se puede destacar'
      : 'Sin funciones esta semana: no puede salir en el Inicio'
    : elegida
      ? `Destacada ${n}. Tocá para sacarla`
      : !puede
        ? 'Solo quien publica en Cinevisión elige las destacadas'
        : llenas
          ? `Ya hay ${MAX} destacadas: sacá una para sumar esta`
          : n
            ? `Sale ${n}ª sola, por la función más próxima. Tocá para fijarla a mano`
            : 'Destacar esta película'
  const activa = enCartel && puede && !enviando && (elegida || !llenas)

  return (
    <button
      type="button"
      className={`mp-estrella mp-estrella--cine${elegida ? ' mp-estrella--elegida' : n ? ' mp-estrella--auto' : ''}`}
      aria-pressed={Boolean(n)}
      aria-label={titulo}
      title={titulo}
      disabled={!activa}
      onClick={() =>
        void guardar(
          elegida
            ? elegidas.filter((e) => e !== id)
            : // En Automática, tocar una de las que salen las fija a todas en su lugar
              !elegidas.length && n
              ? salen
              : [...elegidas, id],
        )
      }
    >
      <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true">
        <path d={ESTRELLA} />
      </svg>
      {n > 0 && <span className="mp-estrella__n">{n}</span>}
    </button>
  )
}
