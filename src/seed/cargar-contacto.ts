// Pone en Ajustes el teléfono, el WhatsApp, la dirección, el correo y las redes reales de la radio, en lugar de los
// que haya (docs/10-demo-en-pc.md). En la demo:
//   docker compose run --rm semilla node_modules/.bin/payload run src/seed/cargar-contacto.ts
// El stream, los correos de los formularios y el aviso propio no se tocan.
import config from '@payload-config'
import { getPayload } from 'payload'

import { cargarContacto } from './contacto'
import { puedeSembrar } from './permitido'

const permiso = puedeSembrar(process.env.NEXT_PUBLIC_SITE_URL)
if (!permiso.ok) {
  console.error(`No se cargan los datos de contacto. ${permiso.motivo}`)
  process.exit(1)
}

const payload = await getPayload({ config })
await cargarContacto(payload)
payload.logger.info('Contacto: teléfono, WhatsApp, dirección, correo y redes cargados.')
process.exit(0)
