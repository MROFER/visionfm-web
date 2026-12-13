// Pone las placas reales de los programas (src/seed/fotos-programas) en los programas cargados, sin tocar
// nada más (docs/10-demo-en-pc.md). En la demo:
//   docker compose run --rm semilla node_modules/.bin/payload run src/seed/cargar-fotos-programas.ts
// Una foto subida a mano desde el panel no se pisa.
import config from '@payload-config'
import { getPayload } from 'payload'

import { cargarFotosProgramas } from './fotos-programas'
import { puedeSembrar } from './permitido'

const permiso = puedeSembrar(process.env.NEXT_PUBLIC_SITE_URL)
if (!permiso.ok) {
  console.error(`No se cargan las fotos de los programas. ${permiso.motivo}`)
  process.exit(1)
}

const payload = await getPayload({ config })
const { puestas, yaEstaban, sinPlaca, conFotoPropia } = await cargarFotosProgramas(payload)
payload.logger.info(`Fotos de programas: ${puestas} puestas, ${yaEstaban} ya estaban.`)
if (conFotoPropia.length) {
  payload.logger.info(`Con foto subida desde el panel, no se tocaron: ${conFotoPropia.join(', ')}.`)
}
if (sinPlaca.length) payload.logger.info(`Sin placa en el sitio viejo: ${sinPlaca.join(', ')}.`)
process.exit(0)
