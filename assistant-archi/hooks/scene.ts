// scene.ts - la scene du panneau :
// une nuit sur le lac, l'allee qui file vers l'horizon, la pyramide de Chichen Itza en briques lumineuses et la sphere
// d'Archi au-dessus (variante A) ou la pyramide seule (variante B). Version simplifiee : SVG anime par CSS, aucun script
// (le panneau n'en fait tourner aucun dans un dessin).
//  repos     : les briques scintillent, la brume derive, le lac miroite
//  reflechit : les briques se soulevent par groupes, comme portees par un champ anti-gravite
//  parle     : une vague de lumiere monte les gradins (et la bouche dans la sphere)
//  ecoute    : des ronds sur le lac
//  erreur / pause : la scene passe en rouge / en orange
// Toutes les classes et animations commencent par « z » : la sphere imbriquee garde les siennes sans melange.

import { sphereSvg } from './sphere'
import type { ModeSphere } from './sphere'
import type { Sujet } from './sujet'

// A : petite sphere au-dessus du temple ; B : pyramide seule ; F : grande sphere qui flotte devant la pyramide,
// au-dessus de l'allee ; R : grande sphere au-dessus de l'eau, avec son reflet dans le lac
export type VarianteScene = 'A' | 'B' | 'F' | 'R'

const f = (x: number) => (Math.round(x * 10) / 10).toString()

function hasard(graine: number) {
  let a = graine >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const W = 400
const H = 300
const HORIZON = 206 // le pied de la pyramide, au bord du lac

export function sceneSvg(mode: ModeSphere, sujet: Sujet | null = null, variante: VarianteScene = 'A'): string {
  const rouge = mode === 'erreur'
  const orange = mode === 'pause'
  const vert = rouge ? '#FF6B5B' : orange ? '#FF8C1A' : '#3DDC97'
  const clair = rouge ? '#FFD2CC' : orange ? '#FFC060' : '#BFF7DC'
  const pierreA = rouge ? '#3A1C19' : orange ? '#3A2812' : '#1B3328'
  const pierreB = rouge ? '#5A2A25' : orange ? '#5A3D18' : '#2A4D3C'
  const alea = hasard(7)
  const css: string[] = []

  // ---------- la pyramide : 9 gradins en briques, l'escalier au milieu, le temple au sommet
  const GRADINS = 9
  const bas = HORIZON
  const hG = 9.2
  const lBas = 206
  const lHaut = 78
  const lEsc = 30
  let briques = ''
  let iBrique = 0
  const brique = (xa: number, ya: number, xb: number, yb: number): string => {
    if (xb - xa < 1.2) return ''
    const i = iBrique++
    const ton = alea() < 0.5 ? 'za' : 'zb'
    return `<path class="${ton} zk${i % 6} zl${i % 9}" d="M${f(xa)} ${f(ya)}H${f(xb)}V${f(yb)}H${f(xa)}Z"/>`
  }
  for (let g = 0; g < GRADINS; g++) {
    const y1 = bas - g * hG
    const y0 = y1 - hG + 1.2
    const l = lBas + ((lHaut - lBas) * g) / (GRADINS - 1)
    const x0 = 200 - l / 2
    const x1 = 200 + l / 2
    briques += `<path class="zrb" d="M${f(x0)} ${f(y0 - 0.4)}H${f(x1)}"/>` // le rebord eclaire du gradin
    for (let r = 0; r < 2; r++) {
      // deux assises de briques par gradin, decalees ; l'escalier les coupe au milieu
      const ya = y0 + r * ((hG - 1.2) / 2)
      const yb = ya + (hG - 1.2) / 2 - 0.5
      let x = x0
      if (r === 0) {
        briques += brique(x0 + 0.5, ya, x0 + 4, yb)
        x = x0 + 4.5
      }
      while (x < x1 - 0.5) {
        const xe = Math.min(x1, x + 7 + alea() * 6)
        if (!(xe > 200 - lEsc / 2 && x < 200 + lEsc / 2)) briques += brique(x + 0.5, ya, xe - 0.5, yb)
        else {
          if (x < 200 - lEsc / 2) briques += brique(x + 0.5, ya, 200 - lEsc / 2 - 0.5, yb)
          if (xe > 200 + lEsc / 2) briques += brique(200 + lEsc / 2 + 0.5, ya, xe - 0.5, yb)
        }
        x = xe
      }
    }
  }
  // l'escalier : marches fines entre deux rampes, les tetes de serpent de Kukulcan au pied
  const yHaut = bas - GRADINS * hG
  let esc = ''
  for (let y = bas; y > yHaut + 1; y -= 3.1) esc += `<path class="zm" d="M${f(200 - lEsc / 2 + 2)} ${f(y)}H${f(200 + lEsc / 2 - 2)}"/>`
  for (const s of [-1, 1]) {
    esc += `<path class="zrp" d="M${f(200 + s * (lEsc / 2))} ${f(bas)}L${f(200 + s * (lEsc / 2 - 1))} ${f(yHaut)}"/>`
    esc += `<path class="zse" d="M${f(200 + s * (lEsc / 2 + 1))} ${f(bas)}q${f(s * 5)} -1 ${f(s * 6)} -4"/>`
  }
  // le temple : murs, corniche, trois portes
  const tX0 = 174
  const tX1 = 226
  const tY1 = yHaut
  const tY0 = tY1 - 22
  let temple = `<path class="za" d="M${tX0} ${f(tY0 + 4)}H${tX1}V${f(tY1)}H${tX0}Z"/>`
  temple += `<path class="zb" d="M${tX0 - 3} ${f(tY0)}H${tX1 + 3}V${f(tY0 + 4)}H${tX0 - 3}Z"/>`
  temple += `<path class="zrb" d="M${tX0 - 3} ${f(tY0 - 0.3)}H${tX1 + 3}"/>`
  for (const dx of [-15, 0, 15]) temple += `<path class="zpo" d="M${f(200 + dx - 3.4)} ${f(tY1)}V${f(tY0 + 9)}H${f(200 + dx + 3.4)}V${f(tY1)}Z"/>`

  // ---------- l'allee : des monolithes de chaque cote, qui filent vers la pyramide
  let allee = ''
  for (let k = 0; k < 6; k++) {
    const p = k / 5 // 0 = le plus proche
    const yb = H - 14 - p * (H - 14 - HORIZON - 4)
    const ech = 1 - p * 0.78
    const h = 46 * ech
    const l = 9 * ech
    for (const s of [-1, 1]) {
      const xc = 200 + s * (150 - p * 112)
      allee += `<path class="zmo zg${k % 3}" d="M${f(xc - l / 2)} ${f(yb)}L${f(xc - l / 2 + 0.6 * ech)} ${f(yb - h)}L${f(xc + l / 2 - 0.6 * ech)} ${f(yb - h - 2 * ech)}L${f(xc + l / 2)} ${f(yb)}Z"/>`
      allee += `<path class="zmb" d="M${f(xc - s * (l / 2 - 0.6 * ech))} ${f(yb - h)}L${f(xc - (s * l) / 2)} ${f(yb)}"/>`
    }
  }

  // ---------- le fond : ciel etoile, montagnes, brume, lac
  const montagnes = `M0 ${HORIZON - 30}L40 ${HORIZON - 52}L78 ${HORIZON - 36}L120 ${HORIZON - 64}L162 ${HORIZON - 40}L200 ${HORIZON - 48}L246 ${HORIZON - 30}L292 ${HORIZON - 70}L338 ${HORIZON - 42}L370 ${HORIZON - 55}L400 ${HORIZON - 38}V${HORIZON}H0Z`
  let etoiles = ''
  for (let i = 0; i < 40; i++) etoiles += `<circle class="zet zk${i % 6}" cx="${f(alea() * W)}" cy="${f(alea() * (HORIZON - 70))}" r="${f(0.4 + alea() * 0.7)}"/>`
  let reflets = ''
  for (let i = 0; i < 9; i++) {
    const y = HORIZON + 8 + i * 9.5
    const l = 40 + alea() * 90
    reflets += `<path class="zre zk${i % 6}" d="M${f(200 - l / 2 + (alea() - 0.5) * 60)} ${f(y)}h${f(l)}"/>`
  }

  // ---------- les couleurs et les animations
  css.push(`.za{fill:${pierreA};stroke:${vert};stroke-opacity:.35;stroke-width:.5}`)
  css.push(`.zb{fill:${pierreB};stroke:${vert};stroke-opacity:.45;stroke-width:.5}`)
  css.push(`.zrb{stroke:${clair};stroke-opacity:.7;stroke-width:.9;fill:none}`)
  css.push(`.zm{stroke:${clair};stroke-opacity:.45;stroke-width:.8}`)
  css.push(`.zrp{stroke:${vert};stroke-width:1.6;stroke-opacity:.8}`)
  css.push(`.zse{stroke:${clair};stroke-width:1.4;fill:none;stroke-linecap:round}`)
  css.push(`.zpo{fill:#050B08;stroke:${vert};stroke-opacity:.5;stroke-width:.5}`)
  css.push(`.zmo{fill:#0E1A15;stroke:${vert};stroke-opacity:.28;stroke-width:.6}`)
  css.push(`.zmb{stroke:${clair};stroke-opacity:.35;stroke-width:.7}`)
  css.push(`.zet{fill:${clair}}`)
  css.push(`.zre{stroke:${clair};stroke-width:.8;stroke-linecap:round}`)
  for (let s = 0; s < 6; s++) css.push(`.zk${s}{animation:zsc ${f(1.6 + s * 0.45)}s ease-in-out ${f(-s * 0.7)}s infinite alternate}`)
  css.push('@keyframes zsc{from{opacity:.55}to{opacity:1}}')
  css.push('@keyframes zsd{from{opacity:.15}to{opacity:.6}}')
  for (let s = 0; s < 6; s++) css.push(`.zet.zk${s},.zre.zk${s}{animation-name:zsd}`)
  css.push('.zbr{animation:zbr 18s ease-in-out infinite alternate}@keyframes zbr{from{transform:translateX(-14px)}to{transform:translateX(14px)}}')
  for (let g = 0; g < 3; g++) css.push(`.zg${g}{animation:zmg ${f(3 + g)}s ease-in-out ${f(-g)}s infinite alternate}`)
  css.push(`@keyframes zmg{from{stroke-opacity:.2}to{stroke-opacity:${mode === 'reflechit' ? 0.9 : 0.45}}}`)

  if (mode === 'reflechit') {
    // anti-gravite : neuf familles de briques se soulevent a tour de role
    for (let l = 0; l < 9; l++) {
      const d = 1.4 + (l % 4) * 0.35
      const hgt = 3 + ((l * 5) % 7)
      css.push(`.zl${l}{transform-box:fill-box;transform-origin:center;animation:zv${l} ${f(d)}s ease-in-out ${f(-l * 0.31)}s infinite alternate}`)
      css.push(`@keyframes zv${l}{from{transform:translateY(0) rotate(0deg)}to{transform:translateY(-${hgt}px) rotate(${l % 2 ? 4 : -4}deg)}}`)
    }
  }
  if (mode === 'parle') {
    // une vague de lumiere qui parcourt les briques, au rythme de la parole
    for (let l = 0; l < 9; l++) css.push(`.zl${l}{animation:zpa .9s ease-in-out ${f(-l * 0.1)}s infinite alternate}`)
    css.push(`@keyframes zpa{from{stroke-opacity:.25}to{stroke-opacity:1;fill:${pierreB}}}`)
  }
  let ronds = ''
  if (mode === 'ecoute') {
    for (let i = 0; i < 3; i++) {
      ronds += `<ellipse class="zon zo${i}" cx="200" cy="${HORIZON + 34}" rx="26" ry="5"/>`
      css.push(`.zo${i}{transform-origin:200px ${HORIZON + 34}px;animation:zon 2.1s ease-out ${f(-i * 0.7)}s infinite}`)
    }
    css.push(`.zon{fill:none;stroke:${vert};stroke-width:1}`)
    css.push('@keyframes zon{from{transform:scale(.4);opacity:.8}to{transform:scale(3.2);opacity:0}}')
  }

  // ---------- la sphere (variante A) au-dessus du temple, ou une lueur au sommet (variante B)
  // variante R : la pyramide part sur la gauche (meme coupee au bord), la sphere reste au centre au-dessus de l'allee
  const decalage = variante === 'R' ? -100 : 0
  let haut = ''
  const placer = (t: number, cx: number, cy: number) =>
    sphereSvg(mode, sujet)
      .replace('<svg ', `<svg x="${f(cx - t / 2)}" y="${f(cy - t / 2)}" `)
      .replace(' width="300" height="300"', ` width="${t}" height="${t}"`)
  if (variante === 'F' || variante === 'R') {
    const t = variante === 'F' ? 170 : 150
    const cy = variante === 'F' ? 168 : 128
    // un voile sombre derriere la sphere : elle se detache du decor sans le cacher
    const voile = `<defs><radialGradient id="zvo"><stop offset="0" stop-color="#030605" stop-opacity=".78"/>` +
      `<stop offset=".62" stop-color="#030605" stop-opacity=".45"/><stop offset="1" stop-color="#030605" stop-opacity="0"/></radialGradient></defs>` +
      `<circle cx="200" cy="${f(cy)}" r="${f(t * 0.62)}" fill="url(#zvo)"/>`
    let reflet = ''
    if (variante === 'R') {
      // le reflet : une lueur ronde sous la ligne d'eau, a l'aplomb de la sphere, rayee de rides qui glissent.
      // (Pas une 2e sphere complete : le panneau refuse un dessin de plus de 131 072 caracteres.)
      const ry = 2 * HORIZON - cy
      let rides = ''
      for (let i = 0; i < 7; i++) {
        const y = HORIZON + 6 + i * 11
        rides += `<rect class="zri" x="${f(200 - t * 0.55)}" y="${f(y)}" width="${f(t * 1.1)}" height="2.2" style="animation-delay:${f(-i * 0.7)}s"/>`
      }
      reflet = `<defs><clipPath id="zrc"><rect x="0" y="${HORIZON}" width="${W}" height="${H - HORIZON}"/></clipPath>` +
        `<radialGradient id="zrg"><stop offset="0" stop-color="${clair}" stop-opacity=".34"/><stop offset=".55" stop-color="${vert}" stop-opacity=".16"/>` +
        `<stop offset="1" stop-color="${vert}" stop-opacity="0"/></radialGradient></defs>` +
        `<g clip-path="url(#zrc)"><ellipse class="zrf" cx="200" cy="${f(ry)}" rx="${f(t * 0.5)}" ry="${f(t * 0.46)}" fill="url(#zrg)"/>${rides}</g>`
      css.push('.zrf{animation:zrf 3.4s ease-in-out infinite alternate}@keyframes zrf{from{opacity:.65}to{opacity:1}}')
      css.push('.zri{fill:#040806;opacity:.55;animation:zri 4.2s ease-in-out infinite alternate}@keyframes zri{from{transform:translateX(-6px)}to{transform:translateX(6px)}}')
    }
    haut = voile + reflet + placer(t, 200, cy)
  } else if (variante === 'A') {
    const t = 118
    const cy = tY0 - t / 2 + 6
    haut = sphereSvg(mode, sujet)
      .replace('<svg ', `<svg x="${f(200 - t / 2)}" y="${f(cy - t / 2)}" `)
      .replace(' width="300" height="300"', ` width="${t}" height="${t}"`)
  } else {
    haut = `<ellipse class="zlu" cx="200" cy="${f(tY0 - 8)}" rx="34" ry="16"/>`
    css.push('.zlu{fill:url(#zlu);animation:zlu 3.9s ease-in-out infinite alternate}@keyframes zlu{from{opacity:.55}to{opacity:1}}')
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
<linearGradient id="zci" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#050A08"/><stop offset=".65" stop-color="#0D1F18"/><stop offset="1" stop-color="#16362A"/>
</linearGradient>
<linearGradient id="zla" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#0E2A20"/><stop offset="1" stop-color="#040806"/>
</linearGradient>
<linearGradient id="zbm" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${vert}" stop-opacity="0"/><stop offset=".5" stop-color="${vert}" stop-opacity=".09"/><stop offset="1" stop-color="${vert}" stop-opacity="0"/>
</linearGradient>
<linearGradient id="zfo" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/>
</linearGradient>
<mask id="zma"><path d="M0 ${HORIZON}H${W}V${H}H0Z" fill="url(#zfo)"/></mask>
<radialGradient id="zlu" cx="50%" cy="50%" r="50%">
<stop offset="0" stop-color="${clair}" stop-opacity=".55"/><stop offset="1" stop-color="${vert}" stop-opacity="0"/>
</radialGradient>
</defs>
<style>${css.join('')}</style>
<path fill="url(#zci)" d="M0 0H${W}V${HORIZON}H0Z"/>
${etoiles}
<path fill="#0A1712" stroke="${vert}" stroke-opacity=".12" d="${montagnes}"/>
<path fill="url(#zla)" d="M0 ${HORIZON}H${W}V${H}H0Z"/>
<g mask="url(#zma)"><g transform="translate(0 ${2 * HORIZON}) scale(1 -1)"><use href="#zpy"/></g></g>
${reflets}
${ronds}
<g class="zbr"><path fill="url(#zbm)" d="M-20 ${HORIZON - 30}H${W + 20}V${HORIZON + 8}H-20Z"/></g>
<g id="zpy">${decalage ? `<g transform="translate(${decalage} 0)">` : ''}${briques}${esc}${temple}${decalage ? '</g>' : ''}</g>
${allee}
${haut}
</svg>`
}
