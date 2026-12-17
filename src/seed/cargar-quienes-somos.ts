// Pone el texto de Quiénes somos (versión corta del 17/12/2026) y su línea de tiempo en Institucional, en lugar de
// los que haya (docs/10-demo-en-pc.md). En la demo:
//   docker compose run --rm semilla node_modules/.bin/payload run src/seed/cargar-quienes-somos.ts
// Ser parte, Tu música, Publicidad y el kit comercial no se tocan.
import config from '@payload-config'
import { getPayload } from 'payload'

import { puedeSembrar } from './permitido'
import { cargarQuienesSomos } from './quienes-somos'

const permiso = puedeSembrar(process.env.NEXT_PUBLIC_SITE_URL)
if (!permiso.ok) {
  console.error(`No se carga Quiénes somos. ${permiso.motivo}`)
  process.exit(1)
}

const payload = await getPayload({ config })
await cargarQuienesSomos(payload)
payload.logger.info('Quiénes somos: texto y línea de tiempo cargados.')
process.exit(0)
