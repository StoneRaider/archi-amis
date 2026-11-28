// Fil d'actualite : tout ce qui bouge chez l'assistant au meme endroit.
// Lecture seule : le panneau lit le fil commun pc/fil/fil.jsonl du chateau
// (l'assistant ou un outil y ajoute une ligne JSON). Rien n'est ecrit ici.
import type { Actu, Chateau } from '../types'

export type Source = {
  fichier: string // relatif au chateau
  source: string
  icone: string
  json?: boolean
  garder?: RegExp // seules les lignes qui correspondent (sur le texte, sans la date)
}

export const SOURCES: Source[] = [
  { fichier: 'pc/fil/fil.jsonl', source: 'archi', icone: '📣', json: true },
]

const ALERTE = /erreur|échec|echec|refus|panne|introuvable|absent|plant|impossible/i
const DATE = /^\[?(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?\]?\s+(.*)$/

function nettoyer(t: string): string {
  return t.replace(/\s+/g, ' ').trim()
}

function quandDe(v: unknown): number {
  if (typeof v === 'number') return v < 1e12 ? v * 1000 : v
  if (typeof v === 'string') {
    const m = DATE.exec(v.replace('T', ' ') + ' x')
    if (m) return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] ?? 0)).getTime()
    const d = Date.parse(v)
    if (!isNaN(d)) return d
  }
  return 0
}

export function lireLignes(src: Source, contenu: string): Actu[] {
  const res: Actu[] = []
  const lignes = contenu.split(/\r?\n/).filter(l => l.trim()).slice(-40)
  for (const l of lignes) {
    let quand = 0
    let texte = ''
    let source = src.source
    let icone = src.icone
    let alerte: boolean | undefined
    if (src.json) {
      let o: any
      try {
        o = JSON.parse(l.replace(/^\uFEFF/, ''))
      } catch {
        continue
      }
      // fil commun : {"quand": "...", "source": "...", "texte": "...", "alerte": true, "icone": "…"}
      quand = quandDe(o.quand)
      texte = typeof o.texte === 'string' ? o.texte : ''
      if (typeof o.source === 'string' && o.source) source = o.source
      if (typeof o.icone === 'string' && o.icone) icone = o.icone
      if (typeof o.alerte === 'boolean') alerte = o.alerte
    } else {
      const m = DATE.exec(l.trim())
      if (!m) continue
      quand = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] ?? 0)).getTime()
      texte = m[7]
      if (src.garder && !src.garder.test(texte)) continue
    }
    texte = nettoyer(texte)
    if (!texte || !quand) continue
    res.push({ quand, source, icone, texte, alerte: alerte ?? ALERTE.test(texte) })
  }
  return res
}

// les mises a jour du chateau (fiches recentes, feuille de route)
export function actusChateau(c: Chateau | null): Actu[] {
  if (!c) return []
  const res: Actu[] = c.recentes.slice(0, 5).map(f => ({ quand: f.mtimeMs, source: 'château', icone: '📝', texte: `Fiche mise à jour : ${f.piece} / ${f.nom}` }))
  if (c.fdr) res.push({ quand: c.fdr, source: 'château', icone: '🗺', texte: 'Feuille de route mise à jour' })
  if (c.erreur) res.push({ quand: c.lu, source: 'château', icone: '⚠', texte: c.erreur, alerte: true })
  return res
}

// tri du plus recent au plus ancien ; une meme ligne repetee (synchro toutes les minutes) n'apparait qu'une fois, la plus recente
export function fusionner(listes: Actu[][], max = 30): Actu[] {
  const tout = listes.flat().sort((a, b) => b.quand - a.quand)
  const vus = new Set<string>()
  const res: Actu[] = []
  for (const a of tout) {
    const k = a.source + '|' + a.texte
    if (vus.has(k)) continue
    vus.add(k)
    res.push(a)
    if (res.length >= max) break
  }
  return res
}
