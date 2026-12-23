import {
  campoParaFuncion,
  diaDe,
  esPrecioValido,
  precioDe,
  type TipoEntrada,
} from '@mrofer/entradas-cine/reglas'

import { FORMATOS } from '../../collections/Peliculas'
import { type Canales, textoDias, textoSeVende } from '../cine/textosTipos'
import type { TipoDeLaFuncion } from './EntradasDeLaFuncion'

const LOS: Record<string, string> = {
  lun: 'los lunes',
  mar: 'los martes',
  mie: 'los miércoles',
  jue: 'los jueves',
  vie: 'los viernes',
  sab: 'los sábados',
  dom: 'los domingos',
}

const idDe = (ref: unknown): number | null => {
  const id = ref && typeof ref === 'object' ? (ref as { id?: unknown }).id : ref
  return typeof id === 'number'
    ? id
    : typeof id === 'string' && /^\d+$/.test(id)
      ? Number(id)
      : null
}

/**
 * Lo que muestra la tarjeta Entradas de una función: cada tipo en venta con su precio en el formato de
 * la función y si se ofrece solo (las reglas son las del módulo de entradas, `precioDe`), y los que la
 * función eligió a mano.
 */
export function entradasDeLaFuncion(
  tipos: readonly Record<string, unknown>[],
  funcion: { formato: string; fechaHora: string; tipos?: unknown },
) {
  const campo = campoParaFuncion(FORMATOS, funcion.formato)
  const inicio = new Date(funcion.fechaHora)
  const dia = Number.isNaN(inicio.getTime()) ? null : diaDe(inicio)
  const lista: TipoDeLaFuncion[] = tipos.map((t) => {
    const tipo = t as unknown as TipoEntrada & { canales?: Canales }
    const precio = campo ? tipo[campo] : null
    return {
      id: Number(tipo.id),
      nombre: tipo.nombre,
      precio: esPrecioValido(precio) ? precio : null,
      corresponde: precioDe(tipo, { campo, dia }) != null,
      especial: Boolean(tipo.especial),
      dondeSeVende: textoSeVende(tipo.canales),
      dias: textoDias(tipo.dias),
    }
  })
  const elegidos = (Array.isArray(funcion.tipos) ? funcion.tipos : [])
    .map(idDe)
    .filter((id): id is number => id != null)
  return {
    formato: FORMATOS.find((f) => f.value === funcion.formato)?.label ?? funcion.formato,
    diaDeLaSemana: dia ? LOS[dia] : 'ese día',
    tipos: lista,
    elegidos,
  }
}
