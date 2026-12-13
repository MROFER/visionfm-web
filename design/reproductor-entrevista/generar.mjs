// Consola del reproductor de entrevistas en web (diseño aprobado por Maximiliano el 13/12/2026).
//
// Desde el trazado aprobado (consola.json, en unidades del dibujo base) arma las dos capas fijas de la
// consola y la geometría de lo que se mueve:
//   public/radio/consola-abajo.svg    placa blanca, riel, marcas y tope
//   public/radio/consola-arriba.svg   tapa, cuerpo naranja, grabados, vidrios, play, perilla y remaches
//   src/sitio/componentes/radio/consola/geometria.ts   avance, cursor, tiempos, play, perilla y botones
// El sitio dibuja el avance y el cursor entre las dos capas, así la sombra de la tapa les cae encima
// como en el diseño; el triángulo del play, la marca y la bolita de la perilla y los botones van arriba.
// Se corre a mano después de tocar consola.json o los colores:
//   node design/reproductor-entrevista/generar.mjs

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const aca = path.dirname(fileURLToPath(import.meta.url))
const raiz = path.resolve(aca, '../..')
const G = JSON.parse(fs.readFileSync(path.join(aca, 'consola.json'), 'utf8'))

// La consola mide 508 px de alto: la sección de 460 más 24 arriba y 24 abajo
const ALTO_SECCION = 460
const SOBRESALE = 24
const [bx0, by0, bx1, by1] = G.bbox
const k = (ALTO_SECCION + 2 * SOBRESALE) / (by1 - by0)

// La caja de las capas: el dibujo más lo que ocupan las sombras (medido en el navegador)
const MARGEN = { izquierda: 44, derecha: 48, arriba: 32, abajo: 64 }
const caja = {
  x: bx0 - MARGEN.izquierda,
  y: by0 - MARGEN.arriba,
  ancho: bx1 - bx0 + MARGEN.izquierda + MARGEN.derecha,
  alto: by1 - by0 + MARGEN.arriba + MARGEN.abajo,
}

const NARANJA = '#F9530A'
const u = (v) => (v / k).toFixed(3) // px de la página → unidades del dibujo
const f = (n) => (+n).toFixed(2)
// Gajos y moleteado: con un decimal alcanza (0,1 unidades son 0,06 px)
const f1 = (n) => (+n).toFixed(1)
const pc = G.play.c
const kc = G.knob.c

// Nudos de luz sobre las lentes (mismo lugar que en el boceto aprobado)
const O2B = (x, y) => [(x - 505) * 0.996 + 505 + 54.47, (y - 472) * 0.996 + 472 - 48.78]
const nudos = [
  [238, 478.44, 10],
  [332, 478.3, 13],
  [398, 478.3, 9],
  [697, 478, 9],
  [752, 477.6, 13],
  [852, 477.57, 10],
].map(([x, y, r]) => [...O2B(x, y), r])

// ------------------------------------------------------------------------------------- definiciones
// Los trazados que se repiten van una sola vez y se usan con <use>
const trazados = {
  union: G.union_fill,
  tapa: G.upper_fill,
  cuerpo: G.body_fill,
  lineaCuerpo: G.body,
  vidrio: G.glassTL_fill,
  linea2: G.line2,
  riel: G.track,
  oro1: G.gold1,
  oro2: G.gold2,
}
G.grooves.forEach((d, i) => (trazados[`surco${i}`] = d))
G.lenses.forEach((d, i) => (trazados[`lente${i}`] = d))
const usar = (nombre, atributos = '') => `<use href="#${nombre}" ${atributos}/>`
const defsTrazados = (nombres) =>
  nombres.map((n) => `<path id="${n}" d="${trazados[n]}"/>`).join('')

const filtros = {
  bLg: 13,
  bShadow: 9,
  bMd: 7,
  bSm: 2.6,
  bXs: 1.1,
  glow: 4,
  glowLg: 8,
}
const filtro = (id) => {
  const ancho = ['bSm', 'bXs'].includes(id)
    ? ['-40%', '180%']
    : ['glow', 'glowLg'].includes(id)
      ? ['-50%', '200%']
      : ['-25%', '150%']
  return `<filter id="${id}" x="${ancho[0]}" y="${ancho[0]}" width="${ancho[1]}" height="${ancho[1]}"><feGaussianBlur stdDeviation="${u(filtros[id])}"/></filter>`
}

const gradientes = {
  gLowFace: `<linearGradient id="gLowFace" gradientUnits="userSpaceOnUse" x1="60" y1="100" x2="960" y2="930"><stop offset="0" stop-color="#FDFDFC"/><stop offset=".6" stop-color="#F8F7F5"/><stop offset="1" stop-color="#F1EFEC"/></linearGradient>`,
  gRim: `<linearGradient id="gRim" gradientUnits="userSpaceOnUse" x1="200" y1="100" x2="960" y2="700"><stop offset="0" stop-color="#ECBDA0"/><stop offset=".42" stop-color="#EEC7AF"/><stop offset=".66" stop-color="#E6A585"/><stop offset=".85" stop-color="#E08F64"/><stop offset="1" stop-color="#DC8559"/></linearGradient>`,
  gRimBR: `<radialGradient id="gRimBR" gradientUnits="userSpaceOnUse" cx="930" cy="640" r="90"><stop offset="0" stop-color="#F6C9A8" stop-opacity=".45"/><stop offset="1" stop-color="#F6C9A8" stop-opacity="0"/></radialGradient>`,
  gSheen: `<linearGradient id="gSheen" gradientUnits="userSpaceOnUse" x1="160" y1="95" x2="520" y2="420"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".55" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
  gBody: `<radialGradient id="gBody" gradientUnits="userSpaceOnUse" cx="300" cy="185" r="830"><stop offset="0" stop-color="#FFB45E"/><stop offset=".2" stop-color="#FF9C4A"/><stop offset=".42" stop-color="#FD7E2E"/><stop offset=".65" stop-color="#FA6418"/><stop offset="1" stop-color="#F4570E"/></radialGradient>`,
  gLum: `<radialGradient id="gLum" gradientUnits="userSpaceOnUse" cx="${pc[0]}" cy="${pc[1]}" r="320"><stop offset="0" stop-color="#FFB27A" stop-opacity=".40"/><stop offset=".5" stop-color="#FF9A5A" stop-opacity=".16"/><stop offset="1" stop-color="#FF9A5A" stop-opacity="0"/></radialGradient>`,
  gDark: `<radialGradient id="gDark" gradientUnits="userSpaceOnUse" cx="700" cy="575" r="300"><stop offset="0" stop-color="#D8400A" stop-opacity=".34"/><stop offset=".6" stop-color="#E0460A" stop-opacity=".14"/><stop offset="1" stop-color="#E0460A" stop-opacity="0"/></radialGradient>`,
  gGlassTL: `<linearGradient id="gGlassTL" gradientUnits="userSpaceOnUse" x1="345" y1="262" x2="200" y2="118"><stop offset="0" stop-color="#FFE9CC" stop-opacity=".22"/><stop offset=".5" stop-color="#FFEEDD" stop-opacity=".26"/><stop offset="1" stop-color="#FFF3E8" stop-opacity=".32"/></linearGradient>`,
  gGold: `<linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBF0CC"/><stop offset=".25" stop-color="#DDB574"/><stop offset=".5" stop-color="#9C6A35"/><stop offset=".72" stop-color="#E9CB8E"/><stop offset="1" stop-color="#8C5F2E"/></linearGradient>`,
  gGoldU: `<linearGradient id="gGoldU" gradientUnits="userSpaceOnUse" x1="${pc[0] - 160}" y1="${pc[1] - 160}" x2="${pc[0] + 160}" y2="${pc[1] + 160}"><stop offset="0" stop-color="#FEF5D2"/><stop offset=".22" stop-color="#E2BF80"/><stop offset=".48" stop-color="#9A6532"/><stop offset=".7" stop-color="#E7C88A"/><stop offset=".86" stop-color="#B98A4C"/><stop offset="1" stop-color="#7E5527"/></linearGradient>`,
  gRivShade: `<radialGradient id="gRivShade" cx=".4" cy=".36" r=".66"><stop offset="0" stop-color="#FFF6DC" stop-opacity=".45"/><stop offset=".55" stop-color="#FFF6DC" stop-opacity="0"/><stop offset=".85" stop-color="#3a2208" stop-opacity=".12"/><stop offset="1" stop-color="#3a2208" stop-opacity=".35"/></radialGradient>`,
  gDome: `<radialGradient id="gDome" cx=".36" cy=".30" r=".80"><stop offset="0" stop-color="#FFA36A"/><stop offset=".32" stop-color="#FF7A30"/><stop offset=".66" stop-color="${NARANJA}"/><stop offset="1" stop-color="#DE430B"/></radialGradient>`,
  gDomeLow: `<radialGradient id="gDomeLow" cx=".55" cy=".92" r=".55"><stop offset="0" stop-color="#FFB24A" stop-opacity=".55"/><stop offset="1" stop-color="#FFB24A" stop-opacity="0"/></radialGradient>`,
  gGloss: `<linearGradient id="gGloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".50"/><stop offset=".7" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
  gGlassDisc: `<radialGradient id="gGlassDisc" cx=".5" cy=".5" r=".5"><stop offset=".6" stop-color="#FFE9DA" stop-opacity=".20"/><stop offset=".9" stop-color="#FFEDE0" stop-opacity=".36"/><stop offset="1" stop-color="#FFF6EE" stop-opacity=".55"/></radialGradient>`,
  gDiscSheen: `<linearGradient id="gDiscSheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset=".45" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>`,
  gNode: `<radialGradient id="gNode" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF8F0" stop-opacity=".75"/><stop offset=".35" stop-color="#FFE6D2" stop-opacity=".35"/><stop offset="1" stop-color="#FFE6D2" stop-opacity="0"/></radialGradient>`,
}
// Las líneas del centro se apagan hacia afuera
;[G.centerL, G.centerR].forEach((c, i) => {
  gradientes[`gCL${i}`] =
    `<linearGradient id="gCL${i}" gradientUnits="userSpaceOnUse" x1="${f(c[0][0])}" y1="${f(c[0][1])}" x2="${f(c[1][0])}" y2="${f(c[1][1])}">` +
    (i === 0
      ? `<stop offset="0" stop-color="#FFF4EA" stop-opacity="0"/><stop offset=".35" stop-color="#FFF4EA" stop-opacity=".85"/><stop offset="1" stop-color="#FFF4EA" stop-opacity=".95"/>`
      : `<stop offset="0" stop-color="#FFF4EA" stop-opacity=".95"/><stop offset=".65" stop-color="#FFF4EA" stop-opacity=".85"/><stop offset="1" stop-color="#FFF4EA" stop-opacity="0"/>`) +
    `</linearGradient>`
})

const svg = (defs, cuerpo) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f(caja.x)} ${f(caja.y)} ${f(caja.ancho)} ${f(caja.alto)}" width="${f(caja.ancho * k)}" height="${f(caja.alto * k)}"><defs>${defs}</defs>${cuerpo}</svg>\n`

// ----------------------------------------------------------------------------- capa de abajo
function capaAbajo() {
  let s = ''
  // 1 placa blanca: sombra, espesor, cara y canto gris
  s += usar(
    'union',
    `fill="#4f463f" opacity=".20" transform="translate(${u(1)} ${u(10)})" filter="url(#bLg)"`,
  )
  s += usar(
    'union',
    `fill="#4f463f" opacity=".16" transform="translate(0 ${u(3)})" filter="url(#bSm)"`,
  )
  s += usar('union', `fill="#D9D6D2" transform="translate(0 ${u(3.2)})"`)
  s += usar('union', `fill="url(#gLowFace)"`)
  s += `<g clip-path="url(#cUnion)">`
  s += usar('union', `fill="none" stroke="#DEDCDA" stroke-width="${u(4.4)}"`)
  s += usar(
    'union',
    `fill="none" stroke="#fff" stroke-opacity=".95" stroke-width="${u(1.2)}" transform="translate(${u(0.9)} ${u(2.2)})"`,
  )
  s += `</g>`
  // 2 riel (sin el avance ni el cursor, que dibuja el sitio), marcas y tope
  const hw = G.track_hw
  s += usar(
    'riel',
    `fill="none" stroke="#B8AFAB" stroke-width="${f(2 * hw)}" stroke-linecap="round"`,
  )
  s += usar(
    'riel',
    `fill="none" stroke="#D3CDCA" stroke-width="${f(2 * hw - 2.6)}" stroke-linecap="round" transform="translate(${u(0.45)} ${u(0.7)})"`,
  )
  s += usar(
    'riel',
    `fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="${u(0.9)}" stroke-linecap="round" transform="translate(${f(hw * 0.55)} ${f(hw * 0.85)})"`,
  )
  for (const t of G.ticks) {
    const st =
      t.kind === 'major'
        ? { w: 3.0, c: '#A24E2A', o: 1 }
        : t.kind === 'mid'
          ? { w: 2.4, c: '#AD6345', o: 0.92 }
          : { w: 1.9, c: '#B8775C', o: 0.85 }
    s += `<line x1="${f(t.a[0])}" y1="${f(t.a[1])}" x2="${f(t.b[0])}" y2="${f(t.b[1])}" stroke="${st.c}" stroke-opacity="${st.o}" stroke-width="${f(st.w)}" stroke-linecap="round"/>`
  }
  s += `<line x1="${G.endstop[0][0]}" y1="${G.endstop[0][1]}" x2="${G.endstop[1][0]}" y2="${G.endstop[1][1]}" stroke="#B29A8D" stroke-width="4.2" stroke-linecap="round"/>`
  const defs =
    defsTrazados(['union', 'riel']) +
    gradientes.gLowFace +
    filtro('bLg') +
    filtro('bSm') +
    `<clipPath id="cUnion">${usar('union')}</clipPath>`
  return svg(defs, s)
}

// ----------------------------------------------------------------------------- capa de arriba
function capaArriba() {
  let s = ''
  // 3 tapa: sombra cálida sobre la placa blanca, canto y vidrio del borde
  s += `<g mask="url(#mNoUpper)">`
  s += usar(
    'tapa',
    `fill="#8A3F22" opacity=".40" transform="translate(${u(3)} ${u(12)})" filter="url(#bShadow)"`,
  )
  s += usar(
    'tapa',
    `fill="#8A3F22" opacity=".22" transform="translate(${u(1.2)} ${u(5)})" filter="url(#bMd)"`,
  )
  s += usar(
    'tapa',
    `fill="#6E2C12" opacity=".22" transform="translate(${u(0.6)} ${u(2.6)})" filter="url(#bSm)"`,
  )
  s += `</g>`
  s += usar('tapa', `fill="#E48A63" transform="translate(0 ${u(2.6)})"`)
  s += usar('tapa', `fill="url(#gRim)"`)
  s += usar('tapa', `fill="url(#gRimBR)"`)
  s += usar('tapa', `fill="url(#gSheen)"`)
  // 4 cuerpo naranja
  s += usar(
    'cuerpo',
    `fill="#9a3206" opacity=".28" transform="translate(${u(0.4)} ${u(1.4)})" filter="url(#bSm)"`,
  )
  s += usar('cuerpo', `fill="url(#gBody)"`)
  s += `<g clip-path="url(#cBody)">`
  s += `<rect x="0" y="0" width="1100" height="1100" fill="url(#gDark)"/>`
  s += `<rect x="0" y="0" width="1100" height="1100" fill="url(#gLum)"/>`
  s += usar(
    'cuerpo',
    `fill="none" stroke="#FFA868" stroke-opacity=".5" stroke-width="${u(30)}" filter="url(#glowLg)"`,
  )
  s += usar(
    'cuerpo',
    `fill="none" stroke="#FFB070" stroke-opacity=".55" stroke-width="${u(9)}" filter="url(#glow)"`,
  )
  s += usar('cuerpo', `fill="none" stroke="#FFC27E" stroke-opacity=".92" stroke-width="${u(2.8)}"`)
  s += `</g>`
  s += usar(
    'lineaCuerpo',
    `fill="none" stroke="#D2602A" stroke-opacity=".6" stroke-width="${u(0.8)}"`,
  )
  s += usar(
    'lineaCuerpo',
    `fill="none" stroke="#7a2a06" stroke-opacity=".18" stroke-width="${u(2.2)}" transform="translate(${u(-0.6)} ${u(-1)})" filter="url(#bXs)"`,
  )
  // 5 grabados: surcos, líneas de luz, lentes, nudos e hilos dorados
  s += `<g mask="url(#mKnob)" clip-path="url(#cBody)">`
  G.grooves.forEach((_, i) => {
    s += usar(
      `surco${i}`,
      `fill="none" stroke="#8E3204" stroke-opacity=".20" stroke-width="${u(3.2)}" transform="translate(${u(-0.3)} ${u(-0.4)})" filter="url(#bXs)"`,
    )
    s += usar(
      `surco${i}`,
      `fill="none" stroke="#FFC08A" stroke-opacity=".95" stroke-width="${u(1.1)}" transform="translate(${u(0.8)} ${u(1.0)})"`,
    )
    s += usar(
      `surco${i}`,
      `fill="none" stroke="#B9480F" stroke-opacity=".95" stroke-width="${u(1.5)}"`,
    )
  })
  s += `</g>`
  ;[G.centerL, G.centerR].forEach((c, i) => {
    s += `<line x1="${f(c[0][0])}" y1="${f(c[0][1])}" x2="${f(c[1][0])}" y2="${f(c[1][1])}" stroke="url(#gCL${i})" stroke-width="${u(3)}" opacity=".55" filter="url(#bXs)"/>`
    s += `<line x1="${f(c[0][0])}" y1="${f(c[0][1])}" x2="${f(c[1][0])}" y2="${f(c[1][1])}" stroke="url(#gCL${i})" stroke-width="${u(0.9)}"/>`
  })
  G.lenses.forEach((_, i) => {
    s += usar(
      `lente${i}`,
      `fill="none" stroke="#FFE9D8" stroke-opacity=".5" stroke-width="${u(2)}" filter="url(#bXs)"`,
    )
    s += usar(
      `lente${i}`,
      `fill="none" stroke="#FFF3EA" stroke-opacity=".92" stroke-width="${u(0.75)}"`,
    )
  })
  for (const n of nudos)
    s += `<circle cx="${f(n[0])}" cy="${f(n[1])}" r="${f(n[2])}" fill="url(#gNode)"/>`
  for (const g of ['oro1', 'oro2']) {
    s += usar(
      g,
      `fill="none" stroke="#7d4a12" stroke-opacity=".35" stroke-width="${u(2.2)}" stroke-linecap="round" transform="translate(${u(0.3)} ${u(1)})" filter="url(#bXs)"`,
    )
    s += usar(g, `fill="none" stroke="url(#gGold)" stroke-width="${u(1.7)}" stroke-linecap="round"`)
    s += usar(
      g,
      `fill="none" stroke="#FFF2CC" stroke-opacity=".7" stroke-width="${u(0.45)}" stroke-linecap="round" transform="translate(${u(-0.3)} ${u(-0.4)})"`,
    )
  }
  // 6 vidrio de la esquina y canto de la tapa
  s += usar('vidrio', `fill="url(#gGlassTL)"`)
  s += `<g clip-path="url(#cUpper)"><g mask="url(#mNoGlass)">${usar('linea2', `fill="none" stroke="#B0420C" stroke-opacity=".38" stroke-width="${u(4.5)}" filter="url(#bSm)"`)}</g></g>`
  s += `<g clip-path="url(#cGlass)">${usar('linea2', `fill="none" stroke="#FFD49A" stroke-opacity=".85" stroke-width="${u(6)}" filter="url(#bXs)"`)}${usar('linea2', `fill="none" stroke="#FFE2B8" stroke-width="${u(2.4)}"`)}${usar('linea2', `fill="none" stroke="#FFF8EE" stroke-opacity=".95" stroke-width="${u(0.9)}"`)}</g>`
  s += usar('linea2', `fill="none" stroke="#E07230" stroke-opacity=".55" stroke-width="${u(0.7)}"`)
  s += `<g clip-path="url(#cUpper)">${usar('tapa', `fill="none" stroke="#FBD9C2" stroke-opacity=".9" stroke-width="${u(3.4)}"`)}</g>`
  s += usar('tapa', `fill="none" stroke="#DE7848" stroke-opacity=".9" stroke-width="${u(1.3)}"`)
  // 7 play: disco de vidrio, aro dorado, bisel y botón (el triángulo lo dibuja el sitio)
  const pl = G.play
  s += `<circle cx="${f(pc[0] + 1)}" cy="${f(pc[1] + 7)}" r="${f(pl.r_glass)}" fill="#A8380A" opacity=".22" filter="url(#bMd)"/>`
  s += `<circle cx="${f(pc[0])}" cy="${f(pc[1])}" r="${f(pl.r_glass)}" fill="url(#gGlassDisc)"/>`
  s += `<circle cx="${f(pc[0])}" cy="${f(pc[1])}" r="${f(pl.r_glass)}" fill="url(#gDiscSheen)"/>`
  s += `<circle cx="${f(pc[0])}" cy="${f(pc[1])}" r="${f(pl.r_glass - 0.8)}" fill="none" stroke="#FFF1E6" stroke-opacity=".9" stroke-width="${u(1.2)}"/>`
  s += `<circle cx="${f(pc[0])}" cy="${f(pc[1])}" r="${f(pl.r_glass - 4)}" fill="none" stroke="#C4500C" stroke-opacity=".18" stroke-width="${u(0.8)}"/>`
  s += `<circle cx="${f(pc[0] + 1.5)}" cy="${f(pc[1] + 9)}" r="${f(pl.r_gold_out + 1)}" fill="#7a2402" opacity=".40" filter="url(#bMd)"/>`
  s += `<circle cx="${f(pc[0])}" cy="${f(pc[1])}" r="${f(pl.r_gold_out)}" fill="url(#gGoldU)"/>`
  s += `<circle cx="${f(pc[0])}" cy="${f(pc[1])}" r="${f(pl.r_gold_out - 0.7)}" fill="none" stroke="#FFF5D6" stroke-opacity=".55" stroke-width="${u(0.5)}"/>`
  s += `<circle cx="${f(pc[0])}" cy="${f(pc[1])}" r="${f(pl.r_gold_in)}" fill="#D24A16"/>`
  s += `<circle cx="${f(pc[0])}" cy="${f(pc[1])}" r="${f(pl.r_gold_in)}" fill="none" stroke="#7a3a10" stroke-opacity=".45" stroke-width="${u(0.6)}"/>`
  s += `<circle cx="${f(pc[0])}" cy="${f(pc[1])}" r="${f(pl.r_dome)}" fill="url(#gDome)"/>`
  s += `<circle cx="${f(pc[0])}" cy="${f(pc[1])}" r="${f(pl.r_dome)}" fill="url(#gDomeLow)"/>`
  s += `<ellipse cx="${f(pc[0] - 6)}" cy="${f(pc[1] - pl.r_dome * 0.47)}" rx="${f(pl.r_dome * 0.72)}" ry="${f(pl.r_dome * 0.42)}" fill="url(#gGloss)" opacity=".8"/>`
  // 8 perilla: vidrio, escala dorada, moleteado y cara (la marca y la bolita las dibuja el sitio)
  const kn = G.knob
  s += `<circle cx="${f(kc[0] + 1)}" cy="${f(kc[1] + 5)}" r="${f(kn.r_glass)}" fill="#A8380A" opacity=".20" filter="url(#bMd)"/>`
  s += `<circle cx="${f(kc[0])}" cy="${f(kc[1])}" r="${f(kn.r_glass)}" fill="#FFE7D6" opacity=".34"/>`
  s += `<circle cx="${f(kc[0])}" cy="${f(kc[1])}" r="${f(kn.r_glass)}" fill="url(#gDiscSheen)"/>`
  s += `<circle cx="${f(kc[0])}" cy="${f(kc[1])}" r="${f(kn.r_glass - 0.6)}" fill="none" stroke="#FFF1E6" stroke-opacity=".9" stroke-width="${u(1.1)}"/>`
  {
    const a0 = (kn.a0 * Math.PI) / 180
    const a1 = (kn.a1 * Math.PI) / 180
    const R = kn.r_arc
    const p0 = [kc[0] + R * Math.cos(a0), kc[1] + R * Math.sin(a0)]
    const p1 = [kc[0] + R * Math.cos(a1), kc[1] + R * Math.sin(a1)]
    const arco = `M${f(p0[0])} ${f(p0[1])} A${f(R)} ${f(R)} 0 0 1 ${f(p1[0])} ${f(p1[1])}`
    s += `<path d="${arco}" fill="none" stroke="#6e3a10" stroke-opacity=".35" stroke-width="${f(kn.arc_w + 1)}" stroke-linecap="round" transform="translate(${u(0.5)} ${u(1.2)})" filter="url(#bXs)"/>`
    s += `<path d="${arco}" fill="none" stroke="url(#gGold)" stroke-width="${f(kn.arc_w)}" stroke-linecap="round"/>`
    s += `<path d="${arco}" fill="none" stroke="#FFF1CC" stroke-opacity=".65" stroke-width="${f(kn.arc_w * 0.22)}" stroke-linecap="round" transform="translate(${u(-0.35)} ${u(-0.45)})"/>`
  }
  s += `<circle cx="${f(kc[0] + 1.2)}" cy="${f(kc[1] + 5)}" r="${f(kn.r_knurl + 1)}" fill="#4a2208" opacity=".42" filter="url(#bMd)"/>`
  s += `<circle cx="${f(kc[0])}" cy="${f(kc[1])}" r="${f(kn.r_knurl)}" fill="#B3844E"/>`
  {
    const n = 150
    let moleteado = ''
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI
      const r0 = kn.r_knurl - 3.2
      const r1 = kn.r_knurl - 0.3
      moleteado += `M${f1(kc[0] + r0 * Math.cos(a))} ${f1(kc[1] + r0 * Math.sin(a))}L${f1(kc[0] + r1 * Math.cos(a))} ${f1(kc[1] + r1 * Math.sin(a))}`
    }
    s += `<path d="${moleteado}" stroke="#6A4418" stroke-width="${u(0.45)}" opacity=".85"/>`
    s += `<circle cx="${f(kc[0])}" cy="${f(kc[1])}" r="${f(kn.r_knurl - 0.4)}" fill="none" stroke="#E7C590" stroke-opacity=".55" stroke-width="${u(0.5)}"/>`
  }
  {
    // Metal cepillado: 144 gajos con la luz de arriba a la izquierda
    const n = 144
    const R = kn.r_face
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * 2 * Math.PI
      const a1 = ((i + 1.1) / n) * 2 * Math.PI
      const v = 0.5 + 0.5 * Math.cos(2 * (a0 + 0.75))
      const v2 = 0.5 + 0.5 * Math.cos(6 * (a0 + 0.2))
      const L = 0.3 + 0.58 * v + 0.05 * v2
      const col = [120 + 130 * L, 86 + 116 * L, 42 + 92 * L].map((x) =>
        Math.round(Math.min(255, x)),
      )
      s += `<path d="M${f1(kc[0])} ${f1(kc[1])}L${f1(kc[0] + R * Math.cos(a0))} ${f1(kc[1] + R * Math.sin(a0))}A${f1(R)} ${f1(R)} 0 0 1 ${f1(kc[0] + R * Math.cos(a1))} ${f1(kc[1] + R * Math.sin(a1))}Z" fill="rgb(${col.join(',')})"/>`
    }
    s += `<circle cx="${f(kc[0])}" cy="${f(kc[1])}" r="${f(R * 0.16)}" fill="#E8CC94" opacity=".35"/>`
    s += `<circle cx="${f(kc[0])}" cy="${f(kc[1])}" r="${f(R - 0.4)}" fill="none" stroke="#FFF1CF" stroke-opacity=".7" stroke-width="${u(0.7)}"/>`
    s += `<circle cx="${f(kc[0])}" cy="${f(kc[1])}" r="${f(R + 1.4)}" fill="none" stroke="#6a4416" stroke-opacity=".55" stroke-width="${u(0.6)}"/>`
  }
  // 9 remaches
  for (const r of G.rivets) {
    const R = G.rivet_r
    s += `<circle cx="${f(r[0] + 0.8)}" cy="${f(r[1] + 3)}" r="${f(R)}" fill="#4a2208" opacity=".38" filter="url(#bSm)"/>`
    const n = 48
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * 2 * Math.PI
      const a1 = ((i + 1.12) / n) * 2 * Math.PI
      const v = 0.5 + 0.5 * Math.cos(2 * (a0 + 0.8))
      const v2 = 0.5 + 0.5 * Math.cos(5 * a0 + 0.4)
      const L = 0.34 + 0.5 * v + 0.1 * v2
      const col = [118 + 128 * L, 84 + 112 * L, 40 + 88 * L].map((x) =>
        Math.round(Math.min(255, x)),
      )
      s += `<path d="M${f1(r[0])} ${f1(r[1])}L${f1(r[0] + R * Math.cos(a0))} ${f1(r[1] + R * Math.sin(a0))}A${f1(R)} ${f1(R)} 0 0 1 ${f1(r[0] + R * Math.cos(a1))} ${f1(r[1] + R * Math.sin(a1))}Z" fill="rgb(${col.join(',')})"/>`
    }
    s += `<circle cx="${f(r[0])}" cy="${f(r[1])}" r="${f(R)}" fill="url(#gRivShade)"/>`
    s += `<circle cx="${f(r[0])}" cy="${f(r[1])}" r="${f(R - 0.5)}" fill="none" stroke="#5e3e14" stroke-opacity=".6" stroke-width="${u(0.5)}"/>`
    s += `<circle cx="${f(r[0])}" cy="${f(r[1])}" r="${f(R - 1.8)}" fill="none" stroke="#FFF0C8" stroke-opacity=".4" stroke-width="${u(0.4)}"/>`
  }

  const defs =
    defsTrazados(['tapa', 'cuerpo', 'lineaCuerpo', 'vidrio', 'linea2', 'oro1', 'oro2']) +
    defsTrazados(G.grooves.map((_, i) => `surco${i}`)) +
    defsTrazados(G.lenses.map((_, i) => `lente${i}`)) +
    Object.entries(gradientes)
      .filter(([id]) => id !== 'gLowFace')
      .map(([, g]) => g)
      .join('') +
    ['bShadow', 'bMd', 'bSm', 'bXs', 'glow', 'glowLg'].map(filtro).join('') +
    `<clipPath id="cBody">${usar('cuerpo')}</clipPath>` +
    `<clipPath id="cUpper">${usar('tapa')}</clipPath>` +
    `<clipPath id="cGlass">${usar('vidrio')}</clipPath>` +
    `<mask id="mKnob" maskUnits="userSpaceOnUse" x="0" y="0" width="1100" height="1100"><rect width="1100" height="1100" fill="#fff"/><circle cx="${f(kc[0])}" cy="${f(kc[1])}" r="${f(G.knob.r_glass)}" fill="#000"/></mask>` +
    `<mask id="mNoGlass" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1500" height="1500"><rect x="-200" y="-200" width="1500" height="1500" fill="#fff"/>${usar('vidrio', 'fill="#000"')}</mask>` +
    `<mask id="mNoUpper" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1500" height="1500"><rect x="-200" y="-200" width="1500" height="1500" fill="#fff"/>${usar('tapa', 'fill="#000"')}</mask>`
  return svg(defs, s)
}

// ----------------------------------------------------------------------------- largo del riel
// El riel es una sola curva de Bézier cúbicas (M y C absolutas). Se mide en tramos cortos y se guarda
// cada cuánto avanza, para ubicar el cursor y el avance sin medir en el navegador.
function puntosDelRiel(d) {
  const numeros = d.match(/-?\d+(\.\d+)?/g).map(Number)
  const tramos = []
  let x = numeros[0]
  let y = numeros[1]
  for (let i = 2; i + 5 < numeros.length; i += 6) {
    tramos.push([
      [x, y],
      [numeros[i], numeros[i + 1]],
      [numeros[i + 2], numeros[i + 3]],
      [numeros[i + 4], numeros[i + 5]],
    ])
    x = numeros[i + 4]
    y = numeros[i + 5]
  }
  const puntos = [[tramos[0][0][0], tramos[0][0][1], 0]]
  let largo = 0
  for (const [p0, p1, p2, p3] of tramos) {
    const pasos = 400
    let anterior = p0
    for (let j = 1; j <= pasos; j++) {
      const t = j / pasos
      const m = 1 - t
      const p = [0, 1].map(
        (c) =>
          m * m * m * p0[c] + 3 * m * m * t * p1[c] + 3 * m * t * t * p2[c] + t * t * t * p3[c],
      )
      largo += Math.hypot(p[0] - anterior[0], p[1] - anterior[1])
      puntos.push([p[0], p[1], largo])
      anterior = p
    }
  }
  return puntos
}

const riel = puntosDelRiel(G.track)
const largoTotal = riel.at(-1)[2]
// Dónde empieza el avance (el 00:00): el punto del riel más cercano al comienzo del avance del diseño
const inicio = riel.reduce((mejor, p) =>
  Math.hypot(p[0] - G.prog_start[0], p[1] - G.prog_start[1]) <
  Math.hypot(mejor[0] - G.prog_start[0], mejor[1] - G.prog_start[1])
    ? p
    : mejor,
)
const largoInicio = inicio[2]
// Un punto cada 4 unidades desde el 00:00 hasta el final, para el cursor y para tocar el riel
const PASO = 4
const tabla = []
for (let l = largoInicio, i = 0; l < largoTotal + PASO; l += PASO, i++) {
  const largo = Math.min(l, largoTotal)
  const j = riel.findIndex((p) => p[2] >= largo)
  const [a, b] = [riel[Math.max(0, j - 1)], riel[j]]
  const t = b[2] === a[2] ? 0 : (largo - a[2]) / (b[2] - a[2])
  tabla.push([+(a[0] + (b[0] - a[0]) * t).toFixed(2), +(a[1] + (b[1] - a[1]) * t).toFixed(2)])
  if (largo === largoTotal) break
}

// El cursor del diseño cae a 408 unidades del 00:00 (prog_len): se comprueba que coincida
const enDiseno = tabla[Math.round(G.prog_len / PASO)]
const desvio = Math.hypot(enDiseno[0] - G.scrub.c[0], enDiseno[1] - G.scrub.c[1])
if (desvio > 2) throw new Error(`El cursor no cae sobre el riel (desvío ${desvio.toFixed(2)})`)

// ----------------------------------------------------------------------------- triángulo y pausa
function trianguloRedondeado(P, r) {
  let d = ''
  for (let i = 0; i < 3; i++) {
    const a = P[(i + 2) % 3]
    const b = P[i]
    const c = P[(i + 1) % 3]
    const v1 = [a[0] - b[0], a[1] - b[1]]
    const v2 = [c[0] - b[0], c[1] - b[1]]
    const l1 = Math.hypot(...v1)
    const l2 = Math.hypot(...v2)
    const angulo = Math.acos((v1[0] * v2[0] + v1[1] * v2[1]) / (l1 * l2))
    const t = r / Math.tan(angulo / 2)
    const p1 = [b[0] + (v1[0] / l1) * t, b[1] + (v1[1] / l1) * t]
    const p2 = [b[0] + (v2[0] / l2) * t, b[1] + (v2[1] / l2) * t]
    d +=
      (i ? ' L' : 'M') +
      f(p1[0]) +
      ' ' +
      f(p1[1]) +
      ` Q${f(b[0])} ${f(b[1])} ${f(p2[0])} ${f(p2[1])}`
  }
  return d + ' Z'
}
// Pausa: dos barras del alto del triángulo, centradas en el botón
const alto = G.play.tri[1][1] - G.play.tri[0][1] - 8
const barra = 23
const hueco = 21
const pausa = [-1, 1].map((lado) => {
  const x = pc[0] + (lado < 0 ? -hueco / 2 - barra : hueco / 2)
  return {
    x: +f(x),
    y: +f(pc[1] - alto / 2),
    ancho: barra,
    alto: +f(alto),
    radio: +f(G.play.tri_r),
  }
})

// ----------------------------------------------------------------------------- archivos
const r2 = (n) => +(+n).toFixed(2)
const geometria = {
  escala: +k.toFixed(6),
  caja: { x: r2(caja.x), y: r2(caja.y), ancho: r2(caja.ancho), alto: r2(caja.alto) },
  dibujo: { x: r2(bx0), y: r2(by0), ancho: r2(bx1 - bx0), alto: r2(by1 - by0) },
  riel: {
    d: G.track,
    medioAncho: G.track_hw,
    largoTotal: r2(largoTotal),
    largoInicio: r2(largoInicio),
    paso: PASO,
    puntos: tabla,
  },
  cursor: { r: G.scrub.r, r2: G.scrub.r2 },
  tiempos: {
    // Texto alineado a la derecha: si pasa de la hora, crece hacia afuera del riel
    transcurrido: { x: r2(G.labels[0].x + G.labels[0].w), y: G.labels[0].y, alto: G.labels[0].h },
    duracion: { x: r2(G.labels[1].x + G.labels[1].w), y: G.labels[1].y, alto: G.labels[1].h },
  },
  play: {
    c: pc.map(r2),
    rBoton: r2(G.play.r_dome),
    rOro: r2(G.play.r_gold_out),
    triangulo: trianguloRedondeado(G.play.tri, G.play.tri_r),
    pausa,
  },
  perilla: {
    c: kc.map(r2),
    rVidrio: r2(G.knob.r_glass),
    rArco: r2(G.knob.r_arc),
    desde: G.knob.a0,
    // Con el volumen al máximo la bolita queda donde la puso el diseño
    hasta: G.knob.dot_a,
    rBolita: r2(G.knob.dot_r),
    marca: G.knob.ind.map((p) => p.map(r2)),
    anchoMarca: r2(G.knob.ind_w),
  },
  botones: G.pills.map((p) => ({
    x: r2(p.x),
    y: r2(p.y),
    ancho: r2(p.w),
    alto: r2(p.h),
    altoLetra: r2(p.capH),
  })),
}

// La geometría va con el formato del repo (Prettier), con cada punto del riel en su renglón
const destino = path.join(raiz, 'src/sitio/componentes/radio/consola/geometria.ts')
const prettier = await import('prettier')
const ts = await prettier.format(
  `// Generado por design/reproductor-entrevista/generar.mjs: no editar a mano.
// Medidas en unidades del dibujo de la consola; \`escala\` las pasa a px de la página en web (1240 px).

export const CONSOLA = ${JSON.stringify(geometria)}
`,
  { ...(await prettier.resolveConfig(destino)), parser: 'typescript' },
)

fs.writeFileSync(path.join(raiz, 'public/radio/consola-abajo.svg'), capaAbajo())
fs.writeFileSync(path.join(raiz, 'public/radio/consola-arriba.svg'), capaArriba())
fs.writeFileSync(destino, ts)
console.log(
  `escala ${k.toFixed(4)} · riel ${largoTotal.toFixed(2)} (00:00 en ${largoInicio.toFixed(2)}) · ${tabla.length} puntos · cursor del diseño a ${desvio.toFixed(2)}`,
)
