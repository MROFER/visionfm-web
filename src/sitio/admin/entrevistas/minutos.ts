/** 754 → "12:34"; 3725 → "1:02:05". */
export function minutos(segundos: number | null | undefined): string {
  if (!segundos || segundos <= 0) return ''
  const s = Math.round(segundos)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const resto = String(s % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${resto}` : `${m}:${resto}`
}
