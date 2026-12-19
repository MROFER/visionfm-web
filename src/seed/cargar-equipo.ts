// Cambia el equipo por el real de Visión (docs/10-demo-en-pc.md). En la demo:
//   docker compose run --rm semilla node_modules/.bin/payload run src/seed/cargar-equipo.ts
//   docker compose up -d --force-recreate app
// Borra a todos los integrantes cargados y los vuelve a crear, sin fotos: las que se hayan subido se pierden.
import config from '@payload-config'
import { getPayload } from 'payload'

import { cargarEquipo } from './equipo'
import { puedeSembrar } from './permitido'

const permiso = puedeSembrar(process.env.NEXT_PUBLIC_SITE_URL)
if (!permiso.ok) {
  console.error(`No se cambia el equipo. ${permiso.motivo}`)
  process.exit(1)
}

const payload = await getPayload({ config })
const { borrados, creados, conConductor } = await cargarEquipo(payload)
payload.logger.info(
  `Equipo: ${borrados} integrantes borrados y ${creados} cargados. ${conConductor} programas con su conductor.`,
)
process.exit(0)
