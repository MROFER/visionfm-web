import type { Metadata } from 'next'

import { Publicidad } from '@/sitio/componentes/globales/Publicidad'
import { ReproductorPantalla } from '@/sitio/componentes/radio/ReproductorPantalla'
import { SoloCelular } from '@/sitio/componentes/radio/SoloCelular'
import { Migas } from '@/sitio/componentes/ui/Migas'
import { obtenerAjustes } from '@/sitio/datos'

export const metadata: Metadata = {
  title: 'En vivo',
  description: 'Escuchá Visión 96.5 FM en vivo desde Fray Bentos.',
}

// En vivo (design/LEEME.md, sección 7): el reproductor a pantalla completa del celular y la tablet, que se
// abre al tocar la cápsula del encabezado. En web no hay página En vivo (3/12/2026): quien llega desde un
// link viejo o un buscador pasa al Inicio, que tiene la radio arriba.
export default async function EnVivo() {
  const ajustes = await obtenerAjustes()
  return (
    <main>
      <SoloCelular />
      <Migas pasos={[{ nombre: 'En vivo' }]} />
      <div className="lg:hidden">
        <ReproductorPantalla>
          <Publicidad ubicacion="radio-en-vivo" aviso={ajustes.avisoPropio} oscuro />
        </ReproductorPantalla>
      </div>
    </main>
  )
}
