import type { Payload } from 'payload'

import { leerDestacadas } from '@/sitio/cinevision/destacadas'
import { DestacadasCliente } from './DestacadasCliente'

/** Se lee en el servidor, para que la franja y las estrellas cambien juntas (src/sitio/cinevision/destacadas.ts). */
export async function Destacadas({ payload }: { payload: Payload }) {
  return <DestacadasCliente {...await leerDestacadas(payload)} />
}
