import { IconoCargando } from '@/sitio/componentes/ui/iconos'

/** La ciudad y el país del cine, para que Google ubique la calle aunque el panel tenga solo «Brasil 3224». */
const CIUDAD = 'Fray Bentos, Uruguay'

/** Lo que se le pide a Google: la dirección del panel, con la ciudad si no la tiene. */
export function consultaDelMapa(direccion: string) {
  return /fray\s*bentos/i.test(direccion) ? direccion : `${direccion}, ${CIUDAD}`
}

/**
 * El mapa de Google con la dirección del cine (Cinevisión → Cómo llegar). Se puede mover y agrandar.
 *
 * Vuelve a ser el mapa de siempre (21/12/2026): el iframe está a la vista desde el principio y carga
 * cuando la persona baja cerca (loading="lazy"). Puede tardar un poquito, pero lo que aparece es siempre
 * el mapa con la ubicación del cine. Antes (16/12) se mostraba una foto fija del panel y el mapa recién
 * aparecía encima cuando avisaba que había cargado; si ese aviso no llegaba, quedaba la foto sin la
 * ubicación. Mientras Google arma el mapa, detrás se ve «Cargando mapa…».
 *
 * A Google se le pasa la dirección con la ciudad (consultaDelMapa): con «Brasil 3224» solo, Google puede
 * entender el país Brasil y no marcar la calle.
 */
export function MapaCine({ direccion }: { direccion: string }) {
  return (
    <div className="relative h-[220px] w-full overflow-hidden bg-sin-foto md:h-[320px]">
      <div
        aria-hidden
        className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center text-meta"
      >
        <IconoCargando tamano={20} />
        <span className="text-xs font-medium md:text-sm">Cargando mapa…</span>
      </div>
      <iframe
        title={`Mapa: ${direccion}`}
        src={`https://www.google.com/maps?q=${encodeURIComponent(consultaDelMapa(direccion))}&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="relative block h-full w-full border-0"
      />
    </div>
  )
}
