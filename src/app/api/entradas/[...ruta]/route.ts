import config from '@payload-config'
import { rutasDeEntradas } from '@mrofer/entradas-cine'
import { getPayload } from 'payload'

export const dynamic = 'force-dynamic'

const sitio = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

/**
 * La compra de entradas por la web: reservar butacas, abrir el pago, el aviso de quien cobra y la
 * página de pago de prueba. Va en /api y no en /cms-api, que está detrás de Access (docs/11).
 */
export const { GET, POST } = rutasDeEntradas({
  payload: () => getPayload({ config }),
  retorno: ({ id, clave }) => `${sitio}/cinevision/compra/${id}?clave=${encodeURIComponent(clave)}`,
})
