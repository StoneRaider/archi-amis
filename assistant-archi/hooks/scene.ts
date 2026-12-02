// scene.ts - la scene du panneau (allee de monolithes, monuments en briques) :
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
// Ce que font les briques pendant que l'assistant reflechit ('S' par defaut) :
//  'A' : elles s'envolent et rebatissent une grande lettre A, puis reviennent
//  'S' : la sphere les aspire comme une galaxie, puis la pyramide se reforme
//  'V' : l'ancien effet anti-gravite (les briques se soulevent sur place)
//  'N' : le monument suit les questions. L'assistant reflechit -> la sphere aspire en spirale le monument en place ;
//  la reponse arrive -> elle recrache le monument suivant, qui reste debout jusqu'a la question d'apres. Pas de minuterie.
export type Envol = 'A' | 'S' | 'V' | 'N'
export type Phase = 'pose' | 'aspire' | 'recrache'

// ---------- les monuments, dessines en briques fines
// Repere de la pyramide : x autour de 200, sol a y = 206. La sphere (x 245-355, y 70-185) cache ce qui depasse a droite : on bati a gauche.
// Un monument = des couches [teinte, zone], la premiere qui contient le point gagne : 1 pierre, 2 figure (plus claire), 3 drape (plis), 4 fond sombre
type Zone = (x: number, y: number) => boolean
type Couche = [number, Zone]
const SOL = 206
const rect = (x0: number, x1: number, y0: number, y1: number): Zone => (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1
const ell = (cx: number, cy: number, rx: number, ry: number): Zone => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1
const caps = (x1: number, y1: number, x2: number, y2: number, r: number): Zone => (x, y) => {
  const dx = x2 - x1, dy = y2 - y1
  const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)))
  return (x - x1 - t * dx) ** 2 + (y - y1 - t * dy) ** 2 <= r * r
}
const poly = (...p: number[]): Zone => (x, y) => {
  let dans = false
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dans = !dans
  }
  return dans
}
const ou = (...z: Zone[]): Zone => (x, y) => z.some(g => g(x, y))
const sauf = (a: Zone, ...trous: Zone[]): Zone => (x, y) => a(x, y) && !trous.some(g => g(x, y))

function colisee(): Couche[] {
  // trois etages d'arcades, l'attique perce de fenetres, les corniches eclairees ; le cote droit en ruine descend sous la sphere
  const haut = (x: number) => (x < 196 ? 86 : x < 246 ? 86 - (x - 196) * 1.3 - ((x * 7) % 7) : 20 - ((x * 5) % 5))
  const mur: Zone = (x, y) => x >= 100 && x <= 302 && y <= SOL && y >= SOL - haut(x)
  const trous: Zone[] = []
  for (let e = 0; e < 3; e++) {
    const yb = SOL - e * 21 - 3, yt = yb - 11
    for (let bx = 102; bx < 298; bx += 15) trous.push(ou(rect(bx + 4, bx + 11, yt + 3.5, yb), ell(bx + 7.5, yt + 3.5, 3.5, 3.5)))
  }
  for (let bx = 104; bx < 196; bx += 15) trous.push(rect(bx + 5, bx + 9, SOL - 80, SOL - 74))
  const plein = sauf(mur, ...trous)
  const bande = (y: number) => [1, 2, 3, 4].some(e => { const yc = SOL - e * 21 + 1.5; return y >= yc - 1.6 && y <= yc + 1.4 })
  return [[2, (x, y) => plein(x, y) && bande(y)], [1, plein]]
}
function gizeh(): Couche[] {
  // Kheops, Khephren (son chapeau de calcaire), Mykerinos ; la face gauche au soleil, la droite dans l'ombre ; le Sphinx devant
  const pyr = (g: number, d: number, sx: number, sy: number) => ({ lum: poly(g, SOL, sx, sy, sx, SOL), omb: poly(sx, SOL, sx, sy, d, SOL) })
  const k = pyr(92, 226, 158, 96), c = pyr(196, 282, 236, 140), m = pyr(262, 306, 284, 186)
  const chapeau = rect(222, 250, 140, 151)
  const sphinx = ou(poly(104, SOL, 104, 199, 112, 195, 136, 195, 140, SOL), poly(130, 197, 131, 186, 135, 183, 139, 186, 141, 197), rect(136, 152, 202, SOL))
  return [[2, sphinx], [2, (x, y) => (c.lum(x, y) || c.omb(x, y)) && chapeau(x, y)], [2, k.lum], [1, k.omb], [2, c.lum], [1, c.omb], [2, m.lum], [1, m.omb]]
}
function zeus(): Couche[] {
  // Zeus d'Olympie (Phidias) : assis de face sur son trone, la Victoire dans la main droite, le sceptre a l'aigle dans la gauche
  const cx = 172
  const figure = ou(
    ell(cx, 82, 6.5, 8), poly(cx - 6, 86, cx + 6, 86, cx + 4, 99, cx - 4, 99), rect(cx - 3, cx + 3, 90, 98), // tete, barbe, cou
    poly(cx - 16, 99, cx + 16, 99, cx + 12, 131, cx - 12, 131), // le buste nu
    caps(cx - 15, 102, cx - 22, 122, 4.2), caps(cx - 22, 122, cx - 40, 124, 3.8), // le bras droit tendu
    poly(cx - 47, 102, cx - 39, 102, cx - 37, 121, cx - 49, 121), ell(cx - 43, 98, 3, 3.4), poly(cx - 47, 104, cx - 57, 94, cx - 46, 112), // la Victoire ailee
    caps(cx + 15, 102, cx + 26, 92, 4.2), caps(cx + 26, 92, cx + 30, 76, 3.8), // le bras gauche leve
    rect(cx + 29, cx + 34, 44, 196), ell(cx + 31.5, 40, 6, 3.2), poly(cx + 25, 39, cx + 20, 31, cx + 30, 37), poly(cx + 38, 39, cx + 43, 31, cx + 33, 37), // sceptre, aigle
    rect(cx - 19, cx - 9, 186, 193), rect(cx + 9, cx + 19, 186, 193)) // les pieds
  const drape = poly(cx - 18, 129, cx + 18, 129, cx + 24, 148, cx + 21, 188, cx - 21, 188, cx - 24, 148)
  const trone = ou(rect(cx - 30, cx + 30, 66, 190), ell(cx - 28, 64, 4, 4), ell(cx + 28, 64, 4, 4), // dossier et pommeaux
    rect(cx - 40, cx - 24, 128, 135), rect(cx + 24, cx + 40, 128, 135), rect(cx - 38, cx - 32, 135, 192), rect(cx + 32, cx + 38, 135, 192), // accoudoirs, pieds
    rect(cx - 46, cx + 46, 192, 199), rect(cx - 52, cx + 52, 199, SOL)) // le marchepied et le socle
  return [[2, figure], [3, drape], [4, trone]] // le trone recule dans l'ombre pour detacher la figure
}
function poseidon(): Couche[] {
  // Poseidon debout sur les vagues, le trident leve dans la main droite, le bras gauche tendu vers la mer
  const cx = 168
  const figure = ou(
    ell(cx, 74, 6.5, 8), poly(cx - 6, 78, cx + 6, 78, cx + 4, 91, cx - 4, 91), rect(cx - 3, cx + 3, 82, 92), // tete, barbe, cou
    poly(cx - 17, 92, cx + 17, 92, cx + 11, 128, cx - 11, 128), // le torse
    poly(cx - 12, 126, cx + 12, 126, cx + 14, 142, cx - 14, 142), // les hanches
    caps(cx - 7, 140, cx - 10, 186, 5.2), caps(cx + 7, 140, cx + 17, 162, 5.2), caps(cx + 17, 162, cx + 15, 186, 4.8), // les jambes
    caps(cx - 16, 95, cx - 28, 112, 4.2), caps(cx - 28, 112, cx - 46, 114, 3.6), // le bras gauche tendu
    caps(cx + 16, 95, cx + 30, 82, 4.2), caps(cx + 30, 82, cx + 33, 60, 3.8), // le bras droit leve
    rect(cx + 31, cx + 36, 30, 186), rect(cx + 19, cx + 48, 30, 34), // la hampe, la traverse
    rect(cx + 19, cx + 23, 14, 34), rect(cx + 31, cx + 36, 6, 34), rect(cx + 44, cx + 48, 14, 34), // les trois dents
    poly(cx + 17, 16, cx + 21, 8, cx + 25, 16), poly(cx + 29.5, 8, cx + 33.5, 0, cx + 37.5, 8), poly(cx + 42, 16, cx + 46, 8, cx + 50, 16))
  const mer: Zone = (x, y) => x >= 104 && x <= 300 && y >= 186 + 4 * Math.sin(x / 7) + 3 * Math.sin(x / 3.1 + 1) && y <= SOL
  return [[2, figure], [3, mer]]
}
function pantheon(): Couche[] {
  // le portique a huit colonnes et son fronton devant, la rotonde et la coupole derriere
  const cx = 176
  const colonnes: Zone[] = []
  for (let k = 0; k < 8; k++) colonnes.push(rect(cx - 64 + k * 17.4, cx - 57 + k * 17.4, 136, 193))
  const coupole = (x: number, y: number) => y <= 112 && ell(cx, 112, 58, 40)(x, y)
  return [
    [2, ou(...colonnes)], [2, poly(cx - 72, 125, cx + 72, 125, cx, 98)], [1, rect(cx - 72, cx + 72, 125, 136)], // colonnes, fronton, entablement
    [1, rect(cx - 74, cx + 74, 193, 199)], [1, rect(cx - 80, cx + 80, 199, SOL)], // les marches
    [1, rect(cx - 2, cx + 2, 70, 73)], [2, (x, y) => coupole(x, y) && x < cx], [1, coupole], [1, rect(cx - 60, cx + 60, 112, 136)]]
}
const DESSINS: Record<string, [() => Couche[], number, number]> = { colisee: [colisee, 4.4, 2.8], zeus: [zeus, 3.4, 2.2], gizeh: [gizeh, 5, 3], poseidon: [poseidon, 3.4, 2.2], pantheon: [pantheon, 4, 2.6] }
export const CYCLE = ['chichen', 'colisee', 'zeus', 'gizeh', 'poseidon', 'pantheon']
// une silhouette devient des briques decalees d'une demi-brique une assise sur deux ; la lumiere vient d'en haut a gauche
type Bloc = { x: number; y: number; w: number; h: number; ton: string }
export function batir(nom: string, alea: () => number): Bloc[] {
  const [dessin, w, h] = DESSINS[nom]
  const couches = dessin()
  const teinte = (x: number, y: number) => { for (const [t, z] of couches) if (z(x, y)) return t; return 0 }
  const out: Bloc[] = []
  for (let k = 0; SOL - (k + 1) * h > -2; k++) {
    const y = SOL - (k + 1) * h
    for (let x = 90 + (k % 2) * (w / 2); x < 312; x += w) {
      const mx = x + w / 2, my = y + h / 2, t = teinte(mx, my)
      if (!t) continue
      const lumiere = !teinte(mx - w, my) || !teinte(mx, my - h) || teinte(mx - w, my) !== t
      const ombre = !teinte(mx + w, my)
      const ton = t === 4 ? (lumiere ? 'za' : 'zd')
        : t === 3 ? (lumiere ? 'zc' : Math.floor((mx - my * 0.2) / 5) % 2 ? 'zb' : 'za')
        : t === 2 ? (lumiere ? 'zc' : ombre ? 'za' : alea() < 0.25 ? 'zc' : 'zb')
        : lumiere ? 'zb' : alea() < 0.15 ? 'zb' : 'za'
      out.push({ x, y, w, h, ton })
    }
  }
  return out
}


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

export function sceneSvg(mode: ModeSphere, sujet: Sujet | null = null, variante: VarianteScene = 'A', envol: Envol = 'S', monument = 0, phase: Phase = 'pose'): string {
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
  let rebords = ''
  type Brique = { xa: number; ya: number; xb: number; yb: number; ton: string; g: number }
  const liste: Brique[] = []
  let gCourant = 0
  const brique = (xa: number, ya: number, xb: number, yb: number): string => {
    if (xb - xa < 1.2) return ''
    liste.push({ xa, ya, xb, yb, ton: alea() < 0.5 ? 'za' : 'zb', g: gCourant })
    return ''
  }
  for (let g = 0; g < GRADINS; g++) {
    gCourant = g
    const y1 = bas - g * hG
    const y0 = y1 - hG + 1.2
    const l = lBas + ((lHaut - lBas) * g) / (GRADINS - 1)
    const x0 = 200 - l / 2
    const x1 = 200 + l / 2
    rebords += `<path class="zrb" d="M${f(x0)} ${f(y0 - 0.4)}H${f(x1)}"/>` // le rebord eclaire du gradin (s'efface pendant l'envol)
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
  // ---------- l'envol : chaque brique recoit sa destination (--x, --y, --s) et son depart (--d)
  const decalageX = variante === 'R' ? -100 : 0
  const envolActif = mode === 'reflechit' && envol !== 'V' && envol !== 'N'
  // 'N' : quel monument est debout, et ce que la sphere en fait ('a' aspire, 'r' recrache, '' rien)
  const narratif = envol === 'N'
  const nomN = narratif ? CYCLE[((monument % CYCLE.length) + CYCLE.length) % CYCLE.length] : ''
  const anim = !narratif ? '' : phase === 'recrache' ? 'r' : mode === 'reflechit' || phase === 'aspire' ? 'a' : ''
  const cibles: ({ x: number; y: number; s: number } | null)[] = liste.map(() => null)
  if (envolActif && envol === 'A') {
    // une grande lettre A, batie brique par brique a la place de la pyramide : deux jambes et une barre
    const HT = 150, EP = 21, HB = 4.3, LB = 9.5
    const demiL = (t: number) => 70 * (1 - t) + 7
    const cases: { x: number; y: number; w: number }[] = []
    for (let rang = 0; rang * HB < HT; rang++) {
      const y = bas - rang * HB - HB / 2
      const t = (bas - y) / HT
      const w = demiL(t)
      for (let x = 200 - w; x < 200 + w; x += LB) {
        const xc = x + LB / 2
        const d = Math.abs(xc - 200)
        const jambe = d <= w && d >= w - EP
        const barre = t > 0.3 && t < 0.42 && d < w
        const pointe = t > 0.9
        if (jambe || barre || pointe) cases.push({ x: xc, y, w: LB - 1 })
      }
    }
    // les briques du bas vont au bas du A : on range les deux listes de bas en haut
    const ordre = liste.map((b, i) => i).sort((i, j) => liste[j].yb - liste[i].yb || liste[i].xa - liste[j].xa)
    ordre.forEach((i, k) => {
      const c = cases[k]
      const b = liste[i]
      if (c) cibles[i] = { x: c.x - (b.xa + b.xb) / 2, y: c.y - (b.ya + b.yb) / 2, s: c.w / (b.xb - b.xa) }
      else cibles[i] = { x: (alea() - 0.5) * 300, y: -120 - alea() * 60, s: 0.3 } // le surplus part en etincelles
    })
  } else if (envolActif && envol === 'S') {
    // la sphere (au centre du panneau) aspire les briques : destination = son coeur, dans le repere de la pyramide
    const sx = 200 - decalageX, sy = variante === 'R' ? 128 : 168
    liste.forEach((b, i) => {
      const a = alea() * Math.PI * 2, rr = alea() * 26
      cibles[i] = { x: sx + Math.cos(a) * rr - (b.xa + b.xb) / 2, y: sy + Math.sin(a) * rr - (b.ya + b.yb) / 2, s: 0.25 }
    })
  }
  const nomMonument = nomN
  if (narratif) {
    // une seule silhouette par dessin, rangee en couches horizontales (0 = en haut) et en deux moities : chaque paquet tourne
    // autour du coeur de la sphere en retrecissant. Pas de coordonnees par brique : le dessin reste leger malgre les briques fines.
    const blocs = nomN === 'chichen' ? liste.map(b => ({ x: b.xa, y: b.ya, w: b.xb - b.xa + 0.5, h: b.yb - b.ya + 0.5, ton: b.ton })) : batir(nomN, alea)
    const yMin = Math.min(...blocs.map(b => b.y)), yMax = Math.max(...blocs.map(b => b.y)) + 0.01
    const paquets = new Map<string, Map<string, string>>()
    for (const b of blocs) {
      const cle = `${Math.min(7, Math.floor(((b.y - yMin) / (yMax - yMin)) * 8))} ${b.x + b.w / 2 < 190 ? 0 : 1}`
      if (!paquets.has(cle)) paquets.set(cle, new Map())
      const tons = paquets.get(cle)!
      tons.set(b.ton, (tons.get(b.ton) ?? '') + `M${f(b.x)} ${f(b.y)}h${f(b.w - 0.5)}v${f(b.h - 0.5)}h${f(0.5 - b.w)}z`)
    }
    for (const [cle, tons] of paquets) {
      const [k, cote] = cle.split(' ')
      briques += `<g class="zq zq${k} zs${cote}">${[...tons].map(([t, d]) => `<path class="${t}" d="${d}"/>`).join('')}</g>`
    }
  } else {
    liste.forEach((b, i) => {
      const c = cibles[i]
      const vars = c ? ` style="--x:${f(c.x)}px;--y:${f(c.y)}px;--s:${f(c.s)};--d:${f(-(GRADINS - b.g) * 0.09 - alea() * 0.5)}s"` : ''
      briques += `<path class="${b.ton} zk${i % 6} zl${i % 9}${c ? ' zen' : ''}"${vars} d="M${f(b.xa)} ${f(b.ya)}H${f(b.xb)}V${f(b.yb)}H${f(b.xa)}Z"/>`
    })
  }

  // l'escalier : marches fines entre deux rampes, les tetes de serpent de Kukulcan au pied
  const yHaut = bas - GRADINS * hG
  let esc = ''
  const fx = envolActif ? ' class="zfx"' : narratif ? ' class="zq zq3 zs1"' : '' // l'escalier et le temple de Chichen Itza partent avec les briques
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

  if (narratif) {
    css.push(`.zc{fill:${rouge ? '#7A3A33' : orange ? '#7A5420' : '#3E7058'};stroke:${clair};stroke-opacity:.5;stroke-width:.4}.zd{fill:${rouge ? '#211110' : orange ? '#21170A' : '#0F1F18'};stroke:${vert};stroke-opacity:.18}.zq path{stroke-width:.35}`)
    if (anim) {
      // chaque paquet tourne autour du coeur de la sphere en retrecissant (une spirale), les deux moities en sens contraires
      const c = `${f(200 - decalageX)}px,${variante === 'R' ? 128 : 168}px`, cm = `${f(decalageX - 200)}px,${variante === 'R' ? -128 : -168}px`
      // une spirale serree : a mi-chemin le paquet a deja fondu de 60 %, il ne balaie pas le ciel
      const loin = (s: number) => `translate(${c}) rotate(${s ? 150 : -150}deg) scale(.03) translate(${cm})`
      const mi = (s: number) => `translate(${c}) rotate(${s ? 70 : -70}deg) scale(.4) translate(${cm})`
      const lueur = `brightness(1.4) drop-shadow(0 0 10px ${vert})`
      css.push('.zq{transform-origin:0 0}')
      for (const s of [0, 1]) {
        if (anim === 'a') css.push(`@keyframes zn${s}{45%{transform:${mi(s)}}to{transform:${loin(s)};opacity:0}}.zs${s}{animation:zn${s} .9s cubic-bezier(.6,0,.85,.3) both}`)
        else css.push(`@keyframes zn${s}{from{transform:${loin(s)};opacity:0}25%{opacity:1}55%{transform:${mi(s)}}}.zs${s}{animation:zn${s} 1.1s cubic-bezier(.16,1,.3,1) both}`)
      }
      // aspire : le haut part le premier ; recrache : la sphere bati de bas en haut
      for (let k = 0; k < 8; k++) css.push(`.zq${k}{animation-delay:${f(anim === 'a' ? k * 0.09 : (7 - k) * 0.13)}s}`)
      css.push(anim === 'a' ? `.zsx{animation:zsg 1.4s ease-out .4s both}@keyframes zsg{to{filter:${lueur}}}`
        : `.zsx{animation:zsg 2s ease-out both}@keyframes zsg{from{filter:${lueur}}}`)
      css.push(`@media (prefers-reduced-motion:reduce){.zs0,.zs1{animation:zno .5s both}.zsx{animation:none}}@keyframes zno{${anim === 'a' ? 'to' : 'from'}{opacity:0}}`)
    }
  } else if (envolActif) {
    // un cycle de 9 s : repos, decollage en arc, le nouveau monument tient, retour. Les briques du haut partent les premieres.
    const fin = envol === 'A' ? 'scale(var(--s),1) rotate(0deg)' : 'scale(var(--s))'
    css.push(`.zen{transform-box:fill-box;transform-origin:center;animation:zen 9s cubic-bezier(.45,0,.2,1) var(--d) infinite}`)
    css.push(`@keyframes zen{0%,8%{transform:translate(0,0)}` +
      `24%{transform:translate(calc(var(--x) * .45),calc(var(--y) * .55 - 46px)) rotate(160deg) scale(.8)}` +
      `40%,66%{transform:translate(var(--x),var(--y)) ${fin}}` +
      `82%{transform:translate(calc(var(--x) * .5),calc(var(--y) * .5 - 30px)) rotate(-120deg)}` +
      `94%,100%{transform:translate(0,0)}}`)
    css.push(`.zen{stroke-opacity:.8}`)
    css.push('.zfx{animation:zfx 9s ease-in-out infinite}@keyframes zfx{0%,10%,90%,100%{opacity:1}24%,76%{opacity:.08}}')
    // la sphere s'illumine quand elle a tout avale
    if (envol === 'S') css.push('.zsx{animation:zsx 9s ease-in-out infinite}@keyframes zsx{0%,22%,74%,100%{filter:brightness(1)}40%,62%{filter:brightness(2.1) drop-shadow(0 0 10px #3DDC97)}}')
  } else if (mode === 'reflechit') {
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

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"${nomMonument ? ` data-monument="${nomMonument}"` : ''}>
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
<g id="zpy">${decalage ? `<g transform="translate(${decalage} 0)">` : ''}${narratif && nomN !== 'chichen' ? '' : `<g${fx}>${rebords}${esc}${temple}</g>`}${briques}${decalage ? '</g>' : ''}</g>
${allee}
${(envolActif && envol === 'S') || anim ? `<g class="zsx">${haut}</g>` : haut}
</svg>`
}
