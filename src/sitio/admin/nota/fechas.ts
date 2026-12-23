/** Fechas del panel de la nota, en la hora de Uruguay y con reloj de 24 horas. Lógica pura. */
const formato = (opciones: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('es-UY', {
    timeZone: 'America/Montevideo',
    hourCycle: 'h23',
    ...opciones,
  })
const hora = formato({ hour: '2-digit', minute: '2-digit' })
const diaClave = formato({ year: 'numeric', month: '2-digit', day: '2-digit' })
const diaCorto = formato({ weekday: 'short', day: '2-digit', month: '2-digit' })

/** "hoy 11:05", "ayer 18:20" o "lun 21/12 09:10", en la hora de Uruguay. */
export function cuando(iso: string, ahora = new Date()): string {
  const fecha = new Date(iso)
  const ayer = new Date(ahora.getTime() - 24 * 60 * 60 * 1000)
  const dia = diaClave.format(fecha)
  if (dia === diaClave.format(ahora)) return `hoy ${hora.format(fecha)}`
  if (dia === diaClave.format(ayer)) return `ayer ${hora.format(fecha)}`
  return `${diaCorto.format(fecha).replace(/\.|,/g, '')} ${hora.format(fecha)}`
}

const conAnio = formato({
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})
const sinAnio = formato({
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})
const anio = formato({ year: 'numeric' })

/** "21/12 11:30", o con el año si no es de este año. */
export function fechaDeLaNota(iso: string, ahora = new Date()): string {
  const fecha = new Date(iso)
  const f = anio.format(fecha) === anio.format(ahora) ? sinAnio : conAnio
  return f.format(fecha).replace(',', '')
}

/** "hace un momento", "hace 2 min", "hace 3 h" o la fecha. */
export function haceCuanto(iso: string, ahora = new Date()): string {
  const minutos = Math.floor((ahora.getTime() - new Date(iso).getTime()) / 60000)
  if (minutos < 1) return 'hace un momento'
  if (minutos < 60) return `hace ${minutos} min`
  if (minutos < 24 * 60) return `hace ${Math.floor(minutos / 60)} h`
  return `el ${fechaDeLaNota(iso, ahora)}`
}
