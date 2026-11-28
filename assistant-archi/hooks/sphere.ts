// La sphere de l'assistant pour le panneau, en SVG anime (CSS),
// puisque le panneau ne fait tourner aucun script dans un dessin.
//  repos     : le disque de points respire, chaque point scintille et derive doucement
//  ecoute    : trois ondes partent de la bulle (on parle au micro)
//  reflechit : les points tourbillonnent, la bulle ondule plus fort
//  parle     : la bouche, un egaliseur de 17 barres en amande, monte et descend
//  erreur    : la meme sphere, en rouge
//  pause     : micro en pause : points eteints, OREILLE BARREE au centre
// Le dessin est le meme a chaque appel pour un meme etat (hasard a graine fixe) : l'animation ne repart pas a zero.

import type { NomSujet, Sujet } from './sujet'

export type ModeSphere = 'repos' | 'ecoute' | 'reflechit' | 'parle' | 'erreur' | 'pause'

const N = 950 // points
const GROUPES = 8 // derive / tourbillon par groupes (vitesses differentes)
const SCINT = 6 // familles de scintillement (decalages differents)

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

const f = (x: number) => (Math.round(x * 10) / 10).toString()

// bord de bulle legerement irregulier (bruit en cosinus), plusieurs formes pour l'onduler
function bord(cx: number, cy: number, R: number, phase: number, force: number): string {
  let d = ''
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2
    const r = R * (1 + force * (Math.sin(3 * a + phase) * 0.5 + Math.sin(5 * a - phase * 1.7) * 0.3 + Math.cos(2 * a + phase * 0.6) * 0.2))
    d += (i ? 'L' : 'M') + f(cx + Math.cos(a) * r) + ' ' + f(cy + Math.sin(a) * r)
  }
  return d + 'Z'
}

export function sphereSvg(mode: ModeSphere, sujet: Sujet | null = null): string {
  const W = 300
  const C = 150
  const R = 108
  const rouge = mode === 'erreur'
  const orange = mode === 'pause' // pause : toute la sphere passe en orange
  const vert = rouge ? '#FF6B5B' : orange ? '#FF8C1A' : '#3DDC97'
  const clair = rouge ? '#FFD2CC' : orange ? '#FFC060' : '#BFF7DC'
  const lisere = rouge ? '#FFB0A6' : orange ? '#FFB347' : '#7FF0C0'
  const tourne = mode === 'reflechit'
  const alea = hasard(42)

  // --- les points : repartis dans le disque, par groupes
  const groupes: string[][] = Array.from({ length: GROUPES }, () => [])
  const bouche = mode === 'parle'
  const enPause = mode === 'pause'
  // en pause, l'oreille barree est une forme comme les sujets : dessinee avec les points lumineux
  const forme = enPause ? dessinerOreilleBarree(C, R, clair) : sujet && mode !== 'erreur' ? dessinerSujet(sujet.nom, C, R, clair) : null
  // avec un sujet, la bouche se fait petite en bas
  const bY = forme ? C + 0.72 * R : C
  const bK = forme ? 0.45 : 1
  for (let i = 0; i < N; i++) {
    const rr = Math.sqrt(alea()) * 0.93
    const a = alea() * Math.PI * 2
    let x = Math.cos(a) * rr
    let y = Math.sin(a) * rr
    if (bouche && !forme && Math.abs(y) < 0.2 && Math.abs(x) < 0.62) {
      x *= 1.08 // on degage la bouche
      y = y < 0 ? y - 0.22 : y + 0.22
    }
    const taille = 1.4 + alea() * 1.6
    const s = Math.floor(alea() * SCINT)
    groupes[i % GROUPES].push(
      `<rect x="${f(C + x * R)}" y="${f(C + y * R)}" width="${f(taille)}" height="${f(taille)}" class="s${s}"/>`,
    )
  }

  // --- animations
  const css: string[] = []
  css.push(`rect{fill:${clair}}`)
  for (let s = 0; s < SCINT; s++) {
    const duree = 1.2 + s * 0.37
    css.push(`.s${s}{animation:sc ${f(duree)}s ease-in-out ${f(-s * 0.53)}s infinite alternate}`)
  }
  css.push('@keyframes sc{from{opacity:.12}to{opacity:.95}}')
  // respiration de toute la sphere (~3,9 s)
  const souffle = mode === 'parle' ? 0.06 : mode === 'ecoute' ? 0.05 : 0.035
  css.push(`.tout{transform-origin:${C}px ${C}px;animation:re ${mode === 'parle' ? '0.9' : '3.9'}s ease-in-out infinite alternate}`)
  css.push(`@keyframes re{from{transform:scale(${f(1 - souffle / 2)})}to{transform:scale(${f(1 + souffle / 2)})}}`)
  for (let g = 0; g < GROUPES; g++) {
    if (tourne) {
      // tourbillon : chaque groupe tourne a sa vitesse, quelques uns a l'envers
      const duree = 2.6 + g * 0.9
      const sens = g % 3 === 2 ? 'reverse' : 'normal'
      css.push(`.g${g}{transform-origin:${C}px ${C}px;animation:tr ${f(duree)}s linear infinite ${sens}}`)
    } else {
      // derive douce (sin(t*0,7), cos(t*0,9) : ~4 % du rayon)
      const duree = 5 + g * 0.8
      const dx = f((alea() - 0.5) * 0.08 * R)
      const dy = f((alea() - 0.5) * 0.08 * R)
      css.push(`.g${g}{animation:d${g} ${f(duree)}s ease-in-out ${f(-g)}s infinite alternate}`)
      css.push(`@keyframes d${g}{from{transform:translate(0,0)}to{transform:translate(${dx}px,${dy}px)}}`)
    }
  }
  css.push('@keyframes tr{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}')

  // --- la bulle : fond holographique + bord qui ondule
  const force = tourne ? 0.06 : 0.025
  const formes = [0, 2.1, 4.2, 0].map(p => bord(C, C, R * 1.02, p, force)).join(';')
  const vitesseBord = tourne ? '1.6s' : '6s'

  // --- ecoute : trois ondes (p = t*0,6 + i/3 : une toutes les 1,67 s)
  let ondes = ''
  if (mode === 'ecoute') {
    for (let i = 0; i < 3; i++) {
      ondes += `<circle cx="${C}" cy="${C}" r="${f(R * 1.06)}" fill="none" stroke="${vert}" stroke-width="1.5" class="o${i}"/>`
      css.push(`.o${i}{transform-origin:${C}px ${C}px;animation:on 1.67s ease-out ${f(-i * 0.556)}s infinite}`)
    }
    css.push('@keyframes on{from{transform:scale(1);opacity:.32}to{transform:scale(1.36);opacity:0}}')
  }

  // --- parle : la bouche, 17 barres en amande
  let barres = ''
  if (bouche) {
    for (let i = 0; i < 17; i++) {
      const u = (i - 8) / 8
      const x = C + u * R * 0.58 * bK
      const h = R * 0.3 * bK * Math.cos((u * Math.PI) / 2.3)
      const l = 4.8 * Math.max(0.6, bK)
      barres += `<rect x="${f(x - l / 2)}" y="${f(bY - h / 2)}" width="${f(l)}" height="${f(h)}" rx="${f(l / 2)}" class="b${i}" style="fill:${clair}"/>`
      const duree = 0.28 + ((i * 7) % 5) * 0.07
      css.push(`.b${i}{transform-origin:${f(x)}px ${f(bY)}px;animation:eq ${f(duree)}s ease-in-out ${f(-i * 0.11)}s infinite alternate}`)
    }
    css.push('@keyframes eq{from{transform:scaleY(.18)}to{transform:scaleY(1)}}')
  }

  let mots = ''
  if (enPause && forme) css.push(...forme.css)
  if (forme && sujet && !enPause) {
    css.push(...forme.css)
    sujet.mots.slice(0, 4).forEach((m, i) => {
      const x = C + [-0.42, 0.38, -0.05, 0.5][i] * R
      const y = C + [0.5, 0.42, 0.6, 0.2][i] * R
      mots += `<text x="${f(x)}" y="${f(y)}" class="m${i}" text-anchor="middle">${echapper(m)}</text>`
      css.push(`.m${i}{animation:mo 5.6s ease-in-out ${f(i * 1.4)}s infinite;opacity:0}`)
    })
    css.push(`.m0,.m1,.m2,.m3{font-family:Segoe UI,Arial,sans-serif;font-size:13px;fill:${clair}}`)
    css.push('@keyframes mo{0%{opacity:0;transform:translateY(0)}20%{opacity:.9}70%{opacity:.75}100%{opacity:0;transform:translateY(-46px)}}')
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}" width="${W}" height="${W}">
<defs>
<radialGradient id="bu" cx="42%" cy="40%" r="62%">
<stop offset="0" stop-color="${clair}" stop-opacity=".10"/>
<stop offset=".72" stop-color="${vert}" stop-opacity=".03"/>
<stop offset="1" stop-color="${lisere}" stop-opacity=".28"/>
</radialGradient>
<radialGradient id="halo" cx="50%" cy="50%" r="50%">
<stop offset=".62" stop-color="${vert}" stop-opacity=".16"/>
<stop offset="1" stop-color="${vert}" stop-opacity="0"/>
</radialGradient>
</defs>
<style>${css.join('')}</style>
<circle cx="${C}" cy="${C}" r="${f(R * 1.32)}" fill="url(#halo)"/>
${ondes}
<g class="tout">
<path fill="url(#bu)" stroke="${lisere}" stroke-opacity=".45" stroke-width="1.2" d="${bord(C, C, R * 1.02, 0, force)}">
<animate attributeName="d" dur="${vitesseBord}" repeatCount="indefinite" values="${formes}"/>
</path>
<g opacity="${enPause ? 0.14 : forme ? 0.3 : 1}">
${groupes.map((g, i) => `<g class="g${i}">${g.join('')}</g>`).join('\n')}
</g>
${forme ? forme.svg : ''}
${barres}
${mots}
</g>
</svg>`
}

function echapper(t: string): string {
  return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

// ---------- pause : l'oreille barree, en pointilles lumineux comme les sujets ----------
function dessinerOreilleBarree(C: number, R: number, clair: string): { svg: string; css: string[] } {
  const P = (u: number, v: number) => `${f(C + u * R)} ${f(C + v * R)}`
  const s = 0.66 // l'oreille occupe bien la sphere
  const Q = (u: number, v: number) => P(u * s, v * s)
  const css = [
    `.pt{fill:none;stroke:${clair};stroke-width:3.1;stroke-linecap:round;stroke-dasharray:0 6.2;animation:sh 1.9s ease-in-out infinite alternate}`,
    '.pt2{animation-delay:-.9s}',
    '@keyframes sh{from{opacity:.62}to{opacity:1}}',
    '.or .pt{stroke-width:4;stroke-dasharray:0 7}',
    '.or .barre{stroke-width:5;stroke-dasharray:0 8}',
  ]
  const ext = `M${Q(-0.45, -0.1)}C${Q(-0.45, -0.7)} ${Q(0.1, -1)} ${Q(0.45, -0.72)}C${Q(0.78, -0.48)} ${Q(0.7, 0)} ${Q(0.42, 0.25)}C${Q(0.26, 0.4)} ${Q(0.22, 0.52)} ${Q(0.16, 0.72)}C${Q(0.08, 1)} ${Q(-0.28, 1)} ${Q(-0.32, 0.7)}`
  const int = `M${Q(-0.18, -0.12)}C${Q(-0.18, -0.48)} ${Q(0.28, -0.52)} ${Q(0.32, -0.26)}C${Q(0.36, -0.04)} ${Q(0.1, 0.06)} ${Q(0.06, 0.28)}`
  const barre = `M${Q(-0.95, -0.95)}L${Q(0.95, 0.95)}`
  return {
    svg: `<g class="or"><path class="pt" d="${ext}"/><path class="pt pt2" d="${int}"/><path class="pt barre" d="${barre}"/></g>`,
    css,
  }
}

// ---------- les formes des sujets, en pointilles lumineux ----------
// Coordonnees en rayons de sphere : (0,0) = centre, 1 = bord.
function dessinerSujet(nom: NomSujet, C: number, R: number, clair: string): { svg: string; css: string[] } {
  const X = (u: number) => f(C + u * R)
  const Y = (v: number) => f(C + v * R)
  const L = (u: number) => f(u * R)
  const css: string[] = [
    `.pt{fill:none;stroke:${clair};stroke-width:3.1;stroke-linecap:round;stroke-dasharray:0 6.2;animation:sh 1.9s ease-in-out infinite alternate}`,
    '.pt2{animation-delay:-.9s}',
    '@keyframes sh{from{opacity:.62}to{opacity:1}}', // la forme reste toujours bien visible
  ]
  const cercle = (u: number, v: number, r: number, cls = 'pt') => `<circle class="${cls}" cx="${X(u)}" cy="${Y(v)}" r="${L(r)}"/>`
  const chemin = (d: string, cls = 'pt') => `<path class="${cls}" d="${d}"/>`
  const tourne = (cls: string, u: number, v: number, duree: number, sens = 'normal') =>
    css.push(`.${cls}{transform-origin:${X(u)}px ${Y(v)}px;animation:tr ${duree}s linear infinite ${sens}}`)
  const symboles = (liste: string[], taille: number) => {
    let out = ''
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.28
      const rr = 0.25 + (0.3 * ((i * 37) % 10)) / 10
      out += `<text class="pt sy${i % 2}" x="${X(Math.cos(a) * rr)}" y="${Y(Math.sin(a) * rr)}" font-size="${f(taille * R * 1.15)}" text-anchor="middle" dominant-baseline="central" style="stroke-width:2.4;stroke-dasharray:0 4.2;font-family:Segoe UI Symbol,Segoe UI,Arial,sans-serif">${echapper(liste[i % liste.length])}</text>`
    }
    css.push('.sy0{animation:fl 3.2s ease-in-out infinite alternate}.sy1{animation:fl 3.2s ease-in-out -1.6s infinite alternate}')
    css.push('@keyframes fl{from{transform:translateY(-4px);opacity:.55}to{transform:translateY(4px);opacity:1}}')
    return out
  }

  switch (nom) {
    case 'meca': {
      const rouage = (u: number, v: number, r: number, dents: number) => {
        let d = ''
        for (let k = 0; k < dents * 4; k++) {
          const a0 = (k / (dents * 4)) * Math.PI * 2
          const a1 = ((k + 1) / (dents * 4)) * Math.PI * 2
          const rr = k % 4 < 2 ? r : r * 0.8
          d += (k ? 'L' : 'M') + X(u + Math.cos(a0) * rr) + ' ' + Y(v + Math.sin(a0) * rr) + 'L' + X(u + Math.cos(a1) * rr) + ' ' + Y(v + Math.sin(a1) * rr)
        }
        return d + 'Z'
      }
      tourne('r1', -0.12, -0.12, 10.5)
      tourne('r2', 0.42, 0.38, 7.3, 'reverse')
      return {
        svg: `<g class="r1">${chemin(rouage(-0.12, -0.12, 0.46, 10))}${cercle(-0.12, -0.12, 0.14, 'pt pt2')}</g>` +
          `<g class="r2">${chemin(rouage(0.42, 0.38, 0.3, 7), 'pt pt2')}${cercle(0.42, 0.38, 0.09)}</g>`,
        css,
      }
    }
    case 'bio': {
      css.push('.ce0,.ce1{animation:mt 16s linear infinite}.ce1{animation-delay:-7.7s}')
      css.push(`@keyframes mt{0%{transform:translateY(${L(0.55)}px);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translateY(${L(-0.6)}px);opacity:0}}`)
      css.push(`.div{transform-origin:${X(-0.3)}px ${Y(0)}px;animation:dv 7s ease-in-out infinite}@keyframes dv{0%,30%{transform:scaleX(1)}60%,85%{transform:scaleX(1.9)}100%{transform:scaleX(1)}}`)
      return {
        svg: `<g class="ce0"><g class="div">${cercle(-0.3, 0, 0.17)}${cercle(-0.3, 0, 0.05, 'pt pt2')}</g></g>` +
          `<g class="ce1">${cercle(0.15, 0, 0.16, 'pt pt2')}${cercle(0.15, 0, 0.05)}${cercle(0.47, 0, 0.16)}${cercle(0.47, 0, 0.05, 'pt pt2')}</g>`,
        css,
      }
    }
    case 'maths':
      return { svg: symboles(['x²', '√3', 'π', 'Σ', '∫', 'Δ', '∞'], 0.3), css }
    case 'argent':
      return { svg: symboles(['€', '$', '₿', '£', '¥', '%'], 0.41), css }
    case 'musique':
      return { svg: symboles(['♪', '♫', '♩', '♬'], 0.54), css }
    case 'personne': {
      const cx = -0.08
      const k = 0.95
      const sx = cx + 0.3 * k
      const sy = 0.14 * k
      const ex = sx + 0.2 * k
      const ey = sy - 0.2 * k
      const epaules = `M${X(cx + Math.cos(Math.PI * 1.05) * 0.42 * k)} ${Y(0.48 * k + Math.sin(Math.PI * 1.05) * 0.42 * k)}A${L(0.42 * k)} ${L(0.42 * k)} 0 0 1 ${X(cx + Math.cos(Math.PI * 1.95) * 0.42 * k)} ${Y(0.48 * k + Math.sin(Math.PI * 1.95) * 0.42 * k)}`
      css.push(`.bras{transform-origin:${X(ex)}px ${Y(ey)}px;animation:sa .8s ease-in-out infinite alternate}@keyframes sa{from{transform:rotate(-23deg)}to{transform:rotate(23deg)}}`)
      return {
        svg: cercle(cx, -0.3 * k, 0.2 * k) + chemin(epaules, 'pt pt2') + chemin(`M${X(sx)} ${Y(sy)}L${X(ex)} ${Y(ey)}`) +
          `<g class="bras">${chemin(`M${X(ex)} ${Y(ey)}L${X(ex)} ${Y(ey - 0.24 * k)}`, 'pt pt2')}${cercle(ex, ey - 0.3 * k, 0.065 * k)}</g>`,
        css,
      }
    }
    case 'animaux': {
      // le chat
      let svg = cercle(0, 0.05, 0.34)
      for (const sg of [-1, 1]) {
        svg += chemin(`M${X(sg * 0.3)} ${Y(-0.12)}L${X(sg * 0.34)} ${Y(-0.5)}L${X(sg * 0.08)} ${Y(-0.27)}`, 'pt pt2')
        svg += `<ellipse class="pt" cx="${X(sg * 0.13)}" cy="${Y(-0.02)}" rx="${L(0.045)}" ry="${L(0.07)}"/>`
        for (const kk of [-1, 0, 1]) svg += chemin(`M${X(sg * 0.12)} ${Y(0.17 + kk * 0.04)}L${X(sg * 0.5)} ${Y(0.13 + kk * 0.09)}`, 'pt pt2')
      }
      svg += chemin(`M${X(-0.05)} ${Y(0.1)}L${X(0.05)} ${Y(0.1)}L${X(0)} ${Y(0.16)}Z`)
      css.push(`.tete{transform-origin:${X(0)}px ${Y(0.3)}px;animation:pe 3s ease-in-out infinite alternate}@keyframes pe{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}`)
      return { svg: `<g class="tete">${svg}</g>`, css }
    }
    case 'meteo': {
      let soleil = cercle(0.2, -0.25, 0.2)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2
        soleil += chemin(`M${X(0.2 + Math.cos(a) * 0.29)} ${Y(-0.25 + Math.sin(a) * 0.29)}L${X(0.2 + Math.cos(a) * 0.41)} ${Y(-0.25 + Math.sin(a) * 0.41)}`, 'pt pt2')
      }
      tourne('so', 0.2, -0.25, 14)
      const nuage = `M${X(-0.5)} ${Y(0.36)}A${L(0.2)} ${L(0.2)} 0 0 1 ${X(-0.42)} ${Y(-0.02)}A${L(0.3)} ${L(0.3)} 0 0 1 ${X(0.12)} ${Y(-0.08)}A${L(0.22)} ${L(0.22)} 0 0 1 ${X(0.42)} ${Y(0.36)}Z`
      css.push(`.nu{animation:ve 5s ease-in-out infinite alternate}@keyframes ve{from{transform:translateX(-${L(0.06)}px)}to{transform:translateX(${L(0.06)}px)}}`)
      return { svg: `<g class="so">${soleil}</g><g class="nu">${chemin(nuage)}</g>`, css }
    }
    case 'lieu': {
      const a0 = (153 * Math.PI) / 180
      const a1 = ((153 + 234) * Math.PI) / 180
      const epingle = `M${X(Math.cos(a0) * 0.38)} ${Y(-0.2 + Math.sin(a0) * 0.38)}A${L(0.38)} ${L(0.38)} 0 1 1 ${X(Math.cos(a1) * 0.38)} ${Y(-0.2 + Math.sin(a1) * 0.38)}L${X(0)} ${Y(0.6)}Z`
      css.push(`.ep{animation:sb 1.4s ease-in-out infinite alternate}@keyframes sb{from{transform:translateY(-${L(0.05)}px)}to{transform:translateY(0)}}`)
      return {
        svg: `<g class="ep">${chemin(epingle)}${cercle(0, -0.2, 0.13, 'pt pt2')}</g><ellipse class="pt pt2" cx="${X(0)}" cy="${Y(0.62)}" rx="${L(0.45)}" ry="${L(0.1)}"/>`,
        css,
      }
    }
    case 'agenda': {
      const P = (u: number, v: number) => `${X(u - 1)} ${Y(v - 1)}`
      const livre = `M${P(1, 0.7)}Q${P(0.7, 0.55)} ${P(0.35, 0.68)}L${P(0.35, 1.42)}Q${P(0.7, 1.3)} ${P(1, 1.45)}Q${P(1.3, 1.3)} ${P(1.65, 1.42)}L${P(1.65, 0.68)}Q${P(1.3, 0.55)} ${P(1, 0.7)}L${P(1, 1.45)}`
      let lignes = ''
      for (let i = 0; i < 3; i++) {
        const y = 0.9 + i * 0.15
        lignes += chemin(`M${P(0.48, y)}L${P(0.86, y)}M${P(1.14, y)}L${P(1.52, y)}`, 'pt pt2')
      }
      return { svg: chemin(livre) + lignes, css }
    }
    case 'sante': {
      const P = (u: number, v: number) => `${X(u - 1)} ${Y(v - 1)}`
      const coeur = `M${P(1, 1.5)}C${P(0.2, 1.0)} ${P(0.45, 0.45)} ${P(1, 0.82)}C${P(1.55, 0.45)} ${P(1.8, 1.0)} ${P(1, 1.5)}Z`
      // battement double (sin(t*7)^8) : ~0,9 s
      css.push(`.co{transform-origin:${X(0)}px ${Y(0.1)}px;animation:bat .9s ease-out infinite}@keyframes bat{0%{transform:scale(1)}12%{transform:scale(1.12)}24%{transform:scale(1.02)}34%{transform:scale(1.07)}55%,100%{transform:scale(1)}}`)
      // l'eclair de l'electrocardiogramme qui traverse
      let ecg = ''
      for (let i = 0; i <= 80; i++) {
        const u = i / 80
        const d = u - 0.5
        const e = -0.05 * Math.exp(-((d + 0.16) ** 2) / 0.002) - 0.5 * Math.exp(-(d * d) / 0.0004) + 0.22 * Math.exp(-((d - 0.035) ** 2) / 0.0005) - 0.08 * Math.exp(-((d - 0.18) ** 2) / 0.003)
        ecg += (i ? 'L' : 'M') + X((u * 2 - 1) * 0.8) + ' ' + Y(0.02 + e * 0.6)
      }
      css.push(`.ecg{fill:none;stroke:#DCFFEE;stroke-width:2.2;stroke-linecap:round;stroke-dasharray:60 400;animation:ek .9s linear infinite}@keyframes ek{from{stroke-dashoffset:60}to{stroke-dashoffset:-400}}`)
      return { svg: `<g class="co">${chemin(coeur)}</g><path class="ecg" d="${ecg}"/>`, css }
    }
    case 'doc': {
      const P = (u: number, v: number) => `${X(u - 1)} ${Y(v - 1)}`
      const dossier = `M${P(0.45, 0.6)}L${P(0.85, 0.6)}L${P(0.97, 0.75)}L${P(1.55, 0.75)}L${P(1.55, 1.45)}L${P(0.45, 1.45)}Z`
      css.push(`.do{animation:dc 2.4s ease-in-out infinite alternate}@keyframes dc{from{transform:translateY(-${L(0.03)}px)}to{transform:translateY(${L(0.03)}px)}}`)
      return { svg: `<g class="do">${chemin(dossier)}${chemin(`M${P(0.45, 0.9)}L${P(1.55, 0.9)}`, 'pt pt2')}</g>`, css }
    }
  }
}
