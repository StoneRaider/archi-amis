// Panneau de l'assistant : la scene (sphere au-dessus du lac), la voix, le fil d'actu, les taches.
// Differences : le nom de l'assistant est celui choisi au premier lancement (~/Archi/config.json),
// le chateau vit dans ~/Archi (cree depuis chateau_modele/ sans jamais ecraser un fichier),
// la voix marche sur Windows, macOS et Linux, et les taches se deplacent sans Python.
// Ce que le panneau ecrit : les fichiers MANQUANTS du chateau au demarrage, memoire/taches.json
// quand on deplace une carte, et sous Windows un petit fichier temporaire (%TEMP%/assistant_archi_voix/lecture.pid)
// pour pouvoir couper la voix. Rien d'autre.
import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Actu, Chateau, Colonne, Etat, Fiche, Ligne, Reglage, Tache } from '../types'
import { actusChateau, fusionner, lireLignes, SOURCES } from './fil_actu'
import { sceneSvg } from './scene'
// le monument suit les questions : l'assistant se met a reflechir -> la sphere aspire le monument debout ;
// la reponse arrive -> elle recrache le suivant (Chichen Itza, Colisee, Zeus, Gizeh, Poseidon, Pantheon), qui reste jusqu'a la question d'apres
let numMonument = 0
let modePrecedent = ''
let recracheA = 0
import type { ModeSphere } from './sphere'
import { devinerSujet } from './sujet'
import type { Sujet } from './sujet'

const PANE = 'assistant-archi'
const NOM_DEFAUT = 'Archi'
let BASE = '' // le chateau, pose par trouverChateau()
let MEM = ''
let AFFICHAGE = ''
let TACHES = ''
let REGLAGE = ''
let PLATEFORME = 'unknown'
let chateauPret: Promise<void> | null = null
const PIECES = ['moi', 'personnes', 'lieux', 'projets', 'travail', 'passions', 'preferences', 'methodes', 'lecons', 'bibliotheque', 'enquetes']

const C = {
  fond: '#0B1410',
  fond2: '#13221B',
  vert: '#3DDC97',
  vertSombre: '#1E6B4C',
  vertClair: '#BFF7DC',
  rouge: '#FF6B5B',
  texte: '#E6F2EC',
  texte2: '#8FA89B',
}

const etat = atom({ plugin: 'assistant-archi', key: 'etat' } as const, 'attente' as Etat)
const fil = atom({ plugin: 'assistant-archi', key: 'fil' } as const, [] as Ligne[], { shape: 'fil-1' })
const chateau = atom({ plugin: 'assistant-archi', key: 'chateau' } as const, null as Chateau | null, { shape: 'chateau-1' })
const reglage = atom({ plugin: 'assistant-archi', key: 'reglage' } as const, { assistant: NOM_DEFAUT, utilisateur: '', tutoiement: true, pret: false } as Reglage, { shape: 'reglage-1' })
const saisie = atom({ plugin: 'assistant-archi', key: 'saisie' } as const, 0)
const voix = atom({ plugin: 'assistant-archi', key: 'voix' } as const, true)
const tourArchi = atom({ plugin: 'assistant-archi', key: 'tourArchi' } as const, false)
const sujet = atom({ plugin: 'assistant-archi', key: 'sujet' } as const, null as (Sujet & { jusqua: number }) | null, { shape: 'sujet-1' })
const parole = atom({ plugin: 'assistant-archi', key: 'parole' } as const, 0)
let derniereQuestion = ''

// ---------- le chateau : ~/Archi, ou le dossier de la variable ARCHI_CHATEAU ----------
function json(texte: string): any {
  return JSON.parse(String(texte).replace(/^\uFEFF/, ''))
}

function slash(p: string): string {
  return p.replace(/\\/g, '/').replace(/\/+$/, '')
}

async function trouverChateau($: any) {
  // la plateforme : celle que donne le moteur ; a defaut, l'environnement (OS=Windows_NT, HOME en /Users/)
  try {
    PLATEFORME = (await $.session.info())?.platform ?? 'unknown'
  } catch {}
  if (PLATEFORME === 'unknown') {
    try {
      const os = (await $.env.get('OS')) || ''
      const home = (await $.env.get('HOME')) || ''
      PLATEFORME = /windows/i.test(os) ? 'windows' : home.startsWith('/Users/') ? 'macos' : home ? 'linux' : 'unknown'
    } catch {}
  }
  let base = ''
  try {
    base = (await $.env.get('ARCHI_CHATEAU')) || ''
  } catch {}
  let maison = ''
  try {
    maison = PLATEFORME === 'windows' ? (await $.env.get('USERPROFILE')) || '' : ''
    if (!maison) maison = (await $.env.get('HOME')) || ''
  } catch {}
  if (base && maison && /^~(?=$|[\\/])/.test(base)) base = slash(maison) + base.slice(1)
  if (!base) base = maison ? slash(maison) + '/Archi' : ''
  BASE = slash(base)
  MEM = BASE + '/memoire'
  AFFICHAGE = BASE + '/pc/affichage/affichage.json'
  TACHES = MEM + '/taches.json'
  REGLAGE = BASE + '/config.json'
}

// copie de chateau_modele/ vers le chateau : seulement les fichiers qui n'existent pas encore
async function poserFichiersManquants($: any, source: string, cible: string): Promise<number> {
  let n = 0
  let entrees: any[] = []
  try {
    entrees = await $.fs.list(source)
  } catch {
    return 0
  }
  for (const f of entrees) {
    const s = source + '/' + f.name
    const c = cible + '/' + f.name
    if (f.kind === 'dir') n += await poserFichiersManquants($, s, c)
    else if (f.kind === 'file') {
      try {
        if (await $.fs.exists(c)) continue
        await $.fs.write(c, await $.fs.read(s))
        n++
      } catch {}
    }
  }
  return n
}

async function preparerChateau($: any) {
  if (!BASE) return
  const neuf = !(await $.fs.exists(BASE + '/pc/fil/fil.jsonl').catch(() => true))
  const n = await poserFichiersManquants($, slash($.plugin.root) + '/chateau_modele', BASE)
  if (neuf && n > 0) {
    try {
      const ligne = JSON.stringify({ quand: maintenant(), source: 'archi', texte: 'Château créé. Bienvenue !', icone: '🏰' })
      await $.fs.write(BASE + '/pc/fil/fil.jsonl', ligne + '\n')
    } catch {}
  }
  if (n > 0) {
    try {
      $.ui.toast(`Château prêt : ${n} fichier(s) posé(s) dans ${BASE}`)
    } catch {}
  }
}

async function lireReglage($: any) {
  let r: Reglage = { assistant: NOM_DEFAUT, utilisateur: '', tutoiement: true, pret: false }
  try {
    const d = json(await $.fs.read(REGLAGE))
    const nom = String(d?.assistant ?? '').trim().slice(0, 30)
    r = {
      assistant: (nom || NOM_DEFAUT).normalize('NFC'),
      utilisateur: String(d?.utilisateur ?? '').trim().slice(0, 40),
      tutoiement: d?.tutoiement !== false,
      pret: !!String(d?.utilisateur ?? '').trim(),
    }
  } catch {}
  await update($, reglage, () => r)
  return r
}

function echapper(t: string): string {
  return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function prefixe(nom: string): RegExp {
  return new RegExp('^\\s*' + echapper(nom.normalize('NFC')) + '(?![\\p{L}\\p{N}_])', 'iu')
}

// ---------- zone d'affichage : l'assistant y montre ce qu'on lui demande (pc/affichage/affichage.json) ----------
type ElementAffiche = { type: 'texte' | 'image'; texte?: string; svg?: string; legende?: string; largeur?: number; hauteur?: number }
type Affichage = { titre: string; plein?: boolean; elements: ElementAffiche[]; quand: number }
const affichage = atom({ plugin: 'assistant-archi', key: 'affichage' } as const, null as Affichage | null, { shape: 'affichage-1' })
let affichageVu = 0
let affichageQuand = 0

async function oublierAncienAffichage($: any) {
  await update($, affichage, () => null)
  try {
    affichageVu = (await $.fs.stat(AFFICHAGE)).mtimeMs ?? 0
    affichageQuand = json(await $.fs.read(AFFICHAGE))?.quand ?? 0
  } catch {}
}

async function lireAffichage($: any) {
  try {
    const m = (await $.fs.stat(AFFICHAGE)).mtimeMs ?? 0
    if (!m) return
    const a = json(await $.fs.read(AFFICHAGE)) as any
    if (m === affichageVu && a?.quand === affichageQuand) return
    affichageVu = m
    affichageQuand = a?.quand ?? 0
    // tout est remis en texte : un fichier mal forme ne doit jamais casser le panneau
    const texte = (v: unknown) => (Array.isArray(v) ? v.join('\n') : v === undefined || v === null ? '' : String(v))
    const num = (v: unknown) => (typeof v === 'number' && v > 0 ? v : undefined)
    const elements: ElementAffiche[] = (Array.isArray(a?.elements) ? a.elements : [])
      .filter((el: any) => el && typeof el === 'object')
      .map((el: any) => ({
        type: el.type === 'image' ? ('image' as const) : ('texte' as const),
        texte: texte(el.texte),
        svg: typeof el.svg === 'string' ? el.svg : undefined,
        legende: texte(el.legende),
        largeur: num(el.largeur),
        hauteur: num(el.hauteur),
      }))
    await update($, affichage, () => (elements.length ? { titre: texte(a?.titre), plein: a?.plein === true, elements, quand: affichageQuand } : null))
  } catch {}
}

// ---------- fil d'actu ----------
const actu = atom({ plugin: 'assistant-archi', key: 'actu' } as const, [] as Actu[], { shape: 'actu-1' })
const actuPlus = atom({ plugin: 'assistant-archi', key: 'actuPlus' } as const, false)

async function lireActu($: any) {
  const listes: Actu[][] = []
  for (const s of SOURCES) {
    try {
      listes.push(lireLignes(s, await $.fs.read(BASE + '/' + s.fichier)))
    } catch {}
  }
  listes.push(actusChateau(await read($, chateau)))
  await update($, actu, () => fusionner(listes))
}

// ---------- taches en kanban : memoire/taches.json ----------
const onglet = atom({ plugin: 'assistant-archi', key: 'onglet' } as const, 'fil' as 'fil' | 'taches')
const taches = atom({ plugin: 'assistant-archi', key: 'taches' } as const, [] as Tache[], { shape: 'taches-1' })
const colTaches = atom({ plugin: 'assistant-archi', key: 'colTaches' } as const, 'en_cours' as Colonne)
const tachesTout = atom({ plugin: 'assistant-archi', key: 'tachesTout' } as const, false)
const NOM_COL: Record<Colonne, string> = { a_faire: 'à faire', en_cours: 'en cours', fait: 'fait' }

// ---------- boite a outils : a droite du fil d'actu, un pense-bete par type de travail ----------
// Un clic sur une ligne PRE-REMPLIT la zone de saisie de la conversation (rien n'est envoye) : on complete et on valide.
// Tiroirs : un seul ouvert a la fois ; 'aucun' = tous fermes. On ajoute une ligne ici a chaque nouvel outil.
type OngletOutils = 'visuel' | 'chantier' | 'methode'
type Outil = { titre: string; aide: string; texte: string }
const ongletOutils = atom({ plugin: 'assistant-archi', key: 'ongletOutils' } as const, 'visuel' as OngletOutils | 'aucun')
const OUTILS: Record<OngletOutils, { nom: string; lignes: Outil[] }> = {
  visuel: {
    nom: 'Site · appli',
    lignes: [
      { titre: '/impeccable init', aide: 'pose le style du projet', texte: '/impeccable init ' },
      { titre: '/impeccable shape', aide: 'créer un écran de zéro', texte: '/impeccable shape ' },
      { titre: '/impeccable critique', aide: 'juger une page, chasser le look IA', texte: '/impeccable critique ' },
      { titre: '/impeccable polish', aide: 'finitions avant mise en ligne', texte: '/impeccable polish ' },
      { titre: '/impeccable adapt', aide: 'passer la page au téléphone', texte: '/impeccable adapt ' },
      { titre: 'bibliothèques d\'UI', aide: 'Uiverse, GSAP, Magic UI, Aceternity…', texte: 'Pioche dans les bibliothèques d\'UI pour ' },
      { titre: 'mobile : Ionic', aide: 'rendu iOS / Android sans React', texte: 'Fais la version téléphone avec Ionic de ' },
    ],
  },
  chantier: {
    nom: 'Chantier',
    lignes: [
      { titre: 'préparer le chantier', aide: 'matériaux, phases, liste de courses', texte: 'Prépare le chantier : ' },
      { titre: 'liste de matériel', aide: 'tout, petit matériel compris', texte: 'Qu\'est-ce qu\'il me faut pour ' },
      { titre: 'impression 3D', aide: 'matière, réglages, étapes', texte: 'Prépare l\'impression 3D de ' },
    ],
  },
  methode: {
    nom: 'Méthode',
    lignes: [
      { titre: 'interroge-moi', aide: 'questions numérotées avant d\'agir', texte: 'Interroge-moi sur ' },
      { titre: 'fais le plan', aide: 'sections, vagues, en parallèle', texte: 'Planifie : ' },
      { titre: 'trouver des boucles', aide: 'tâches qui reviennent, à confier', texte: 'Trouve-moi des boucles' },
      { titre: 'passation', aide: 'pour reprendre dans une autre session', texte: 'Fais une passation' },
    ],
  },
}

async function lireTaches($: any) {
  try {
    const d = json(await $.fs.read(TACHES))
    const l: Tache[] = (Array.isArray(d?.taches) ? d.taches : [])
      .filter((t: any) => t && typeof t.id === 'string' && typeof t.colonne === 'string' && Object.prototype.hasOwnProperty.call(NOM_COL, t.colonne))
      .filter((t: any, i: number, tout: any[]) => tout.findIndex(x => x.id === t.id) === i) // un id en double : la premiere carte seulement
      .map((t: any) => ({ id: t.id, titre: String(t.titre ?? ''), projet: String(t.projet ?? ''), colonne: t.colonne, maj: t.maj }))
    await update($, taches, () => l)
  } catch {
    await update($, taches, () => [])
  }
}

function maintenant(): string {
  const d = new Date()
  const z = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}`
}

// deplace une carte. Controle de version : on relit le fichier juste avant d'ecrire ; s'il a change
// (l'assistant vient de l'ecrire), on refait le deplacement sur la nouvelle version, au plus 3 fois.
async function deplacerTache($: any, id: string, col: Colonne) {
  let phrase = ''
  try {
    let t: any = null
    for (let essai = 0; ; essai++) {
      const lu = await $.fs.read(TACHES)
      const d = json(lu)
      t = (d?.taches ?? []).find((x: any) => x?.id === id)
      if (!t) throw new Error('tâche introuvable')
      t.colonne = col
      t.maj = maintenant()
      d.maj = t.maj
      if ((await $.fs.read(TACHES)) !== lu) {
        if (essai >= 2) throw new Error('le tableau change sans arrêt, nouvel essai plus tard')
        continue
      }
      await $.fs.write(TACHES, JSON.stringify(d, null, 1) + '\n')
      break
    }
    phrase = `« ${court(String(t.titre ?? id), 50)} » → ${NOM_COL[col]}`
  } catch (err: any) {
    phrase = 'Pas déplacée : ' + String(err?.message ?? err).slice(0, 120)
  }
  try {
    $.ui.toast(phrase)
  } catch {}
  await lireTaches($)
}

// ---------- la voix ----------
// Windows : la voix francaise de Windows (SAPI), par PowerShell. macOS et Linux : la voix du systeme ($.audio.speak).
const PS = 'C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe'
const SCRIPT_VOIX =
  "[Console]::InputEncoding = [Text.Encoding]::UTF8; $t = [Console]::In.ReadToEnd(); " +
  "$d = Join-Path $env:TEMP 'assistant_archi_voix'; New-Item -ItemType Directory -Force $d | Out-Null; " +
  "$p = Join-Path $d 'lecture.pid'; $s = (Get-Process -Id $PID).StartTime.Ticks; " +
  "Set-Content -Path $p -Value ([string]$PID + ';' + $s) -Encoding ascii; " +
  "try { $v = New-Object -ComObject SAPI.SpVoice; $f = $v.GetVoices('Language=40C'); " +
  "if ($f.Count -gt 0) { $v.Voice = $f.Item(0) }; [void]$v.Speak($t) } " +
  "finally { if ((Test-Path $p) -and ((Get-Content $p -Raw).Trim() -eq ([string]$PID + ';' + $s))) { Remove-Item $p -Force -ErrorAction SilentlyContinue } }"
// le stop ne touche qu'un processus dont le numero ET l'heure de demarrage sont ceux notes par la voix :
// un numero perime (PC redemarre, voix coupee net) ne peut jamais arreter un autre programme
const SCRIPT_TAIRE =
  "$p = Join-Path $env:TEMP 'assistant_archi_voix\\lecture.pid'; if (Test-Path $p) { " +
  "$v = (Get-Content $p -Raw).Trim() -split ';'; $i = [int]$v[0]; " +
  "$q = Get-Process -Id $i -ErrorAction SilentlyContinue; " +
  "if ($q -and $v.Count -eq 2 -and [string]$q.StartTime.Ticks -eq $v[1]) { Stop-Process -Id $i -Force -ErrorAction SilentlyContinue }; " +
  "Remove-Item $p -Force -ErrorAction SilentlyContinue }"
const VOIX_MAC = 'Thomas' // voix francaise livree avec macOS ; absente : voix par defaut
let coupure: AbortController | null = null
// file d'attente : les phrases se disent l'une apres l'autre, sans bloquer l'ecriture de la reponse.
// « generation » change a chaque arret : ce qui etait en attente n'est plus dit.
let fileVoix: Promise<void> = Promise.resolve()
let generation = 0

function direEnFile($: any, texte: string, g = generation) {
  fileVoix = fileVoix.then(() => (g === generation ? dire($, texte, g) : undefined)).catch(() => {})
}

let voixEnCours = false // un PowerShell de voix tourne : seul cas ou le stop a quelque chose a arreter
const MODELE_SYNTHESE = 'haiku'

function consigneOrale(r: Reglage): string {
  const qui = r.utilisateur || "la personne"
  return (
    `Tu es ${r.assistant}, l'assistant de ${qui}, et tu lui parles à voix haute. On te donne ta réponse écrite complète : ` +
    `dis-en l'essentiel à l'oral, en 1 à 3 phrases courtes (40 mots au plus), en français parlé, ${r.tutoiement ? 'en tutoyant' : 'en vouvoyant'}. ` +
    "Le résultat d'abord, puis ce qu'il y a à faire s'il y a quelque chose à faire. Pas de liste, pas de markdown, " +
    "pas de chemin de fichier, pas de code, pas d'URL, pas d'emoji, pas de parenthèses. Arrondis les nombres. " +
    'Réponds uniquement par le texte à dire.'
  )
}

function texteSimple(t: string): string {
  return t
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[*_#>|]/g, ' ')
    .replace(/^\s*[-•]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.])/g, '$1')
    .trim()
}

async function syntheseOrale($: any, reponse: string): Promise<string> {
  const simple = texteSimple(reponse)
  if (simple.length <= 220) return simple
  try {
    const r = await $.model.complete({
      model: MODELE_SYNTHESE,
      system: consigneOrale(await read($, reglage)),
      prompt: reponse.slice(0, 12000),
      maxTokens: 300,
      timeoutMs: 25000,
    })
    if (r.isAnswered && r.text.trim()) return texteSimple(r.text)
  } catch {}
  return (simple.match(/[^.!?]+[.!?]/g) || [simple]).slice(0, 2).join(' ').slice(0, 300)
}

async function dire($: any, texte: string, g = generation) {
  if (!texte) return
  const n = Date.now()
  await update($, parole, () => n)
  try {
    $.clock.after(Math.min(30000, 900 + texte.length * 72), () => void update($, parole, p => (p === n ? 0 : p)))
  } catch {}
  if (PLATEFORME === 'windows') {
    // coupe par le bouton stop (generation changee) : on s'arrete la ; vraie panne : repli sur la voix du systeme
    try {
      voixEnCours = true
      const res = await $.process.run([PS, '-NoProfile', '-NonInteractive', '-Command', SCRIPT_VOIX], { stdin: texte, timeoutMs: 120000 })
      if (res.exitCode === 0 || g !== generation) return
    } catch {
      if (g !== generation) return
    } finally {
      voixEnCours = false
    }
  }
  const ctl = new AbortController()
  coupure = ctl
  try {
    await $.audio.speak(texte, PLATEFORME === 'macos' ? { voice: VOIX_MAC, signal: ctl.signal } : { signal: ctl.signal })
    return
  } catch {
    if (ctl.signal.aborted) return
  }
  if (PLATEFORME === 'macos') {
    try {
      await $.audio.speak(texte, { signal: ctl.signal })
    } catch {}
  }
}

async function taire($: any) {
  generation++
  await update($, parole, () => 0)
  try {
    coupure?.abort('coupé')
  } catch {}
  coupure = null
  if (PLATEFORME !== 'windows' || !voixEnCours) return
  try {
    await $.process.run([PS, '-NoProfile', '-NonInteractive', '-Command', SCRIPT_TAIRE], { timeoutMs: 15000 })
  } catch {}
}

// ---------- parler d'abord : Claude ecrit la phrase orale en premier (ligne 🔊), le panneau la dit des qu'elle arrive ----------
const MARQUE_ORALE = '🔊'

function consigneParlerDabord(r: Reglage): string {
  const qui = r.utilisateur || "l'utilisateur"
  const ton = r.tutoiement ? 'en le ou la tutoyant' : 'en le ou la vouvoyant'
  return (
    `Panneau ${r.assistant}, mode vocal : quand le message de ${qui} commence par « ${r.assistant} », la toute première ligne de ta réponse, ` +
    `avant tout outil et tout autre texte, commence par « 🔊 » suivi de ce que ${r.assistant} dit à voix haute : 1 ou 2 phrases ` +
    `courtes en français parlé, ${ton}, sans markdown ni chemin de fichier. Si tu dois d'abord chercher ou agir, ` +
    `cette ligne l'annonce en quelques mots (« 🔊 Je regarde ça. ») et ta réponse se termine par une dernière ligne ` +
    "« 🔊 » qui donne le résultat à l'oral, sans répéter la première. Ensuite seulement, ta réponse écrite habituelle." +
    (r.pret
      ? ''
      : ` Le château n'a pas encore de réglage (${BASE}/config.json absent ou sans prénom) : au premier message, suis la partie « Premier lancement » du skill archi.`)
  )
}

let ditsCeTour: string[] = []
let tamponOral = ''

function lignesOrales(texte: string, complet: boolean): string[] {
  const lignes = texte.split('\n')
  if (!complet) lignes.pop()
  return lignes
    .map(l => l.trim())
    .filter(l => l.startsWith(MARQUE_ORALE))
    .map(l => texteSimple(l.slice(MARQUE_ORALE.length)).replace(/^[«"\s]+|[»"\s]+$/g, ''))
    .filter(l => l.length > 0)
}

async function direNouvelles($: any, texte: string, complet: boolean) {
  if (!(await read($, voix)) || !(await read($, tourArchi))) return
  const forme = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, ' ').trim()
  for (const l of lignesOrales(texte, complet)) {
    const f = forme(l)
    if (!f || ditsCeTour.some(d => { const g = forme(d); const [c, lg] = f.length < g.length ? [f, g] : [g, f]; return lg.includes(c) && c.length >= 0.6 * lg.length })) continue
    ditsCeTour.push(l)
    direEnFile($, l)
  }
}

function heure(): string {
  const d = new Date()
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
}

function quand(ms: number): string {
  if (!ms) return ''
  const min = Math.round((Date.now() - ms) / 60000)
  if (min < 1) return "à l'instant"
  if (min < 60) return `il y a ${min} min`
  const h = Math.round(min / 60)
  if (h < 24) return `il y a ${h} h`
  return `il y a ${Math.round(h / 24)} j`
}

function court(t: string, n: number): string {
  const s = t.trim()
  return s.length > n ? s.slice(0, n - 1) + '…' : s
}

async function lireChateau($: any): Promise<Chateau> {
  const res: Chateau = { pieces: [], recentes: [], outils: [], fdr: 0, lu: Date.now() }
  const toutes: Fiche[] = []
  if (!BASE) return { ...res, erreur: 'dossier personnel introuvable' }
  try {
    if (!(await $.fs.exists(MEM))) return { ...res, erreur: `château introuvable (${BASE})` }
    for (const piece of PIECES) {
      let n = 0
      try {
        for (const f of await $.fs.list(MEM + '/' + piece)) {
          if (f.kind === 'file' && /\.(md|txt)$/i.test(f.name) && !/^[A-ZÉÈ]/.test(f.name)) {
            n++
            toutes.push({ piece, nom: f.name.replace(/\.(md|txt)$/i, ''), mtimeMs: f.mtimeMs })
          }
        }
      } catch {}
      res.pieces.push({ piece, n })
    }
    toutes.sort((a, b) => b.mtimeMs - a.mtimeMs)
    res.recentes = toutes.slice(0, 5)
    try {
      res.fdr = (await $.fs.stat(MEM + '/feuille_de_route.txt')).mtimeMs ?? 0
    } catch {}
    try {
      res.outils = Object.keys(json(await $.fs.read(BASE + '/outils/registre.json'))).sort()
    } catch {}
  } catch {
    res.erreur = `château illisible (${BASE})`
  }
  return res
}

let titreOuvert = ''

async function rafraichir($: any) {
  if (chateauPret) await chateauPret
  const reg = await lireReglage($)
  if (titreOuvert && reg.assistant !== titreOuvert) {
    titreOuvert = reg.assistant
    try {
      $.ui.toast(`Je m'appelle maintenant ${reg.assistant}. Le titre du volet suivra à sa prochaine ouverture.`)
    } catch {}
  }
  const c = await lireChateau($)
  await update($, chateau, () => c)
  await lireActu($)
  await lireTaches($)
}

let tourEnCours = false
let dejaRenvoye = '' // le dernier message renvoye apres une coupure (jamais deux fois de suite)

async function envoyer($: any, texte: string) {
  const t = texte.trim().normalize('NFC')
  if (!t) return
  const nom = (await read($, reglage)).assistant
  const complet = prefixe(nom).test(t) ? t : `${nom}, ${t}`
  // pas de file d'attente maison : elle pouvait rester bloquee apres un tour interrompu, et les messages
  // gardes se perdaient. Le message part toujours ; pendant un tour, il entre dans le tour en cours.
  if (tourEnCours) {
    try {
      $.ui.toast('Message envoyé pendant que je travaille.')
    } catch {}
  }
  await update($, saisie, n => n + 1)
  // un message envoye par le panneau a l'origine « plugin », jamais « composer » : l'appli refuse alors d'ouvrir
  // une session. Pour ces demandes-la, le texte va dans la zone de saisie et l'utilisateur appuie sur Entree :
  // ce geste-la compte comme tape par lui.
  if (DEMANDE_SESSION.test(complet)) {
    try {
      const avant = await $.prompt.read()
      const brouillon = (avant?.text ?? '').trim()
      const r = await $.prompt.fill({ text: (brouillon ? '\n' : '') + complet, mode: 'append' })
      if (r?.isFilled) {
        try {
          $.ui.toast('Appuie sur Entrée pour ouvrir la session.')
        } catch {}
        return
      }
      // « unanswered » : le texte est peut-etre arrive dans la zone ; tout autre refus : on envoie normalement
      if (r?.refusal === 'unanswered') {
        try {
          $.ui.toast('Regarde la zone de saisie, puis appuie sur Entrée.')
        } catch {}
        return
      }
    } catch {}
  }
  void soumettre($, complet, tourEnCours)
}

// Envoi sur : `$.prompt.submit` ne rejette pas quand le moteur jette un message (par exemple apres un Stop
// pendant un tour) : il resout `{ drop }`. Donc :
// 1. pendant un tour, le message est confie tout de suite au moteur (`wait: false` : prevu pour qu'il entre
//    dans le tour en cours ; les versions qui ignorent l'option le gardent pour la fin du tour) ;
// 2. s'il est jete quand meme, il repart une fois, en attendant la fin du tour ;
// 3. jete une deuxieme fois, il va dans la zone de saisie, avec un message : rien ne se perd sans le dire.
async function soumettre($: any, texte: string, pendantTour: boolean, essai = 0) {
  let r: any
  try {
    r = await $.prompt.submit(pendantTour && essai === 0 ? { text: texte, asUser: true, wait: false } : { text: texte, asUser: true })
  } catch (err) {
    r = { drop: String(err) }
  }
  if (!r || typeof r.drop !== 'string') return
  if (essai === 0) {
    try {
      $.ui.toast('Ton message a été bloqué : je le renvoie.')
    } catch {}
    try {
      $.clock.after(1500, () => void soumettre($, texte, false, 1))
    } catch {
      void soumettre($, texte, false, 1)
    }
    return
  }
  let rempli = false
  try {
    const avant: any = await Promise.resolve($.prompt.read()).catch(() => null)
    const brouillon = (avant?.text ?? '').trim()
    rempli = !!(await $.prompt.fill({ text: (brouillon ? '\n' : '') + texte, mode: 'append' }))?.isFilled
  } catch {}
  try {
    $.ui.toast(rempli
      ? 'Ton message n’est pas parti : il est dans la zone de saisie, appuie sur Entrée.'
      : 'Ton message n’est pas parti : « ' + court(texte, 80) + ' ». Renvoie-le.')
  } catch {}
}

// demandes d'ouverture de session : « ouvre-moi une session », « lance une nouvelle session », « une session à part »…
const DEMANDE_SESSION = /\bsession\s+(à|a)\s+part\b|\b(ouvre|ouvrir|lance|lancer|démarre|demarre|crée|cree)[-\s](moi|nous)?[-\s]?(une|un)?\s*(nouvelle\s+)?session\b(?!\s+(ssh|stripe|de\s+tests?|parlementaire)\b)/i

const MOT_ETAT: Record<Etat, string> = {
  attente: 'Je suis là.',
  reflechit: 'Je réfléchis…',
  erreur: 'Souci de mon côté, il faut réessayer.',
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await trouverChateau($)
    chateauPret = preparerChateau($)
    try {
      await $.command.register({ name: 'panneau-assistant', description: 'Ouvrir le panneau de l’assistant' })
    } catch {}
    void chateauPret
      .then(() => lireReglage($))
      .then(r => {
        titreOuvert = r.assistant
        return $.ui.open({ id: PANE, title: r.assistant, backgroundColor: C.fond })
      })
      .catch(() => {})
    void chateauPret.then(() => oublierAncienAffichage($)).then(() => rafraichir($)).catch(() => {})
    try {
      void Promise.resolve($.clock.every(5 * 60 * 1000, () => void rafraichir($))).catch(() => {})
      void Promise.resolve($.clock.every(60 * 1000, () => void lireActu($).then(() => lireTaches($)))).catch(() => {})
      void Promise.resolve($.clock.every(2000, () => void lireAffichage($))).catch(() => {})
    } catch {}
    return next(e)
  })

  on('command.run', { command: 'panneau-assistant' }, async $ => {
    const r = await lireReglage($)
    titreOuvert = r.assistant
    await $.ui.open({ id: PANE, title: r.assistant, backgroundColor: C.fond })
    void rafraichir($)
    return { text: `Panneau ${r.assistant} ouvert.` }
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      tourEnCours = true
      await update($, etat, () => 'reflechit' as Etat)
      const t = e.text.trim().normalize('NFC')
      const nom = (await read($, reglage)).assistant
      const pourArchi = prefixe(nom).test(t)
      if (t) await update($, tourArchi, () => pourArchi)
      if (pourArchi) void taire($)
      ditsCeTour = []
      derniereQuestion = t
      tamponOral = ''
      if (t && !t.startsWith('<')) {
        const sans = t.replace(new RegExp('^\\s*' + echapper(nom.normalize('NFC')) + '(?![\\p{L}\\p{N}_])\\s*[,:]?\\s*', 'iu'), '').trim()
        await update($, fil, l => [...l, { qui: 'toi' as const, texte: court(sans, 400), heure: heure() }].slice(-12))
      }
    }
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      tourEnCours = false
      void lireAffichage($)
      const ok = e.reason === 'answer' || e.reason === 'aborted'
      await update($, etat, () => (ok ? 'attente' : 'erreur') as Etat)
      // un tour coupe dans les 4 premieres secondes sans un mot (l'appli qui redemarre, par exemple) :
      // la question est renvoyee, une seule fois
      const q = derniereQuestion
      if (e.reason === 'aborted' && !e.answer.trim() && (e.durationMs ?? 99999) < 4000 && q && !q.startsWith('<') && q !== dejaRenvoye) {
        dejaRenvoye = q
        try {
          $.ui.toast('Ton message a été coupé avant ma réponse : je le renvoie.')
        } catch {}
        void soumettre($, q, false, 1)
      } else if (e.reason === 'answer') dejaRenvoye = ''
      if (e.answer.trim()) {
        await update($, fil, l => [...l, { qui: 'archi' as const, texte: court(e.answer, 1500), heure: heure() }].slice(-12))
        if (e.reason === 'answer' && (await read($, tourArchi))) {
          const s = devinerSujet(derniereQuestion, e.answer)
          if (s) {
            const duree = Math.min(45000, Math.max(20000, 1500 + texteSimple(e.answer).length * 20))
            const jusqua = Date.now() + duree
            await update($, sujet, () => ({ ...s, jusqua }))
            try {
              $.clock.after(duree + 50, () => void update($, sujet, x => (x && x.jusqua <= Date.now() ? null : x)))
            } catch {}
          } else await update($, sujet, () => null)
        }
        if (e.reason === 'answer' && (await read($, voix)) && (await read($, tourArchi))) {
          const reponse = e.answer
          if (lignesOrales(reponse, true).length > 0) await direNouvelles($, reponse, true)
          else if (ditsCeTour.length === 0) {
            try {
              const g = generation
              $.clock.after(10, () =>
                void syntheseOrale($, reponse).then(async t => {
                  if (g === generation && (await read($, voix))) direEnFile($, t, g)
                }),
              )
            } catch {}
          }
        }
      }
      void rafraichir($)
    }
    return next(e)
  })

  on('prompt.compose', async ($, e, next) => {
    const r = await next(e)
    const reg = await read($, reglage)
    return { sections: [...r.sections, { id: 'assistant-archi:parler-dabord', text: consigneParlerDabord(reg), scope: 'session' as const }] }
  })

  on('turn.step', async function* ($, e, next) {
    const flux = next(e)
    if (e.agentId === undefined && tamponOral && !tamponOral.endsWith('\n')) tamponOral += '\n'
    while (true) {
      const r = await flux.next()
      if (r.done) return r.value
      const c: any = r.value
      if (e.agentId === undefined && c && c.kind === 'text' && typeof c.text === 'string') {
        tamponOral += c.text
        if (c.text.includes('\n') && tamponOral.includes(MARQUE_ORALE)) await direNouvelles($, tamponOral, false)
      }
      yield r.value
    }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const T = $.ui.resolve(e) as any
    const { Box, Text, Button } = T
    const Svg = T.Svg
    const Input = T.Input
    const reg = await read($, reglage)
    const et = await read($, etat)
    const nSaisie = await read($, saisie)
    const parle = await read($, voix)
    const aff = await read($, affichage)
    const actus = await read($, actu)
    const plus = await read($, actuPlus)
    const ong = await read($, onglet)
    const ongO = await read($, ongletOutils)
    const lesTaches = await read($, taches)
    const col = await read($, colTaches)
    const tout = await read($, tachesTout)
    const ch = await read($, chateau)
    const compte: Record<Colonne, number> = { a_faire: 0, en_cours: 0, fait: 0 }
    for (const t of lesTaches) compte[t.colonne]++
    const dansCol = lesTaches.filter(t => t.colonne === col).sort((a, b) => String(b.maj ?? '').localeCompare(String(a.maj ?? '')))
    const plein = !!aff?.plein
    const taille = (el: ElementAffiche, lmax: number, hmax: number) => {
      const w = el.largeur || lmax, h = el.hauteur || hmax
      const k = Math.min(lmax / w, hmax / h)
      return { l: Math.round(w * k), h: Math.round(h * k) }
    }
    const largeurImage = plein ? Math.max(260, Math.min(760, Math.round(((e.props as any)?.bodyColumns ?? 44) * 7.6))) : 320
    const parleMaintenant = (await read($, parole)) > 0
    const suj = await read($, sujet)
    const mode: ModeSphere = et === 'erreur' ? 'erreur' : parleMaintenant ? 'parle' : et === 'reflechit' ? 'reflechit' : 'repos'
    if (modePrecedent === 'reflechit' && mode !== 'reflechit') { numMonument++; recracheA = Date.now() }
    modePrecedent = mode
    // la sortie du monument ne se joue qu'une fois : passe 2,5 s, il est simplement debout (un nouveau rendu ne la rejoue pas)
    const phase = mode === 'reflechit' ? 'aspire' : Date.now() - recracheA < 2500 ? 'recrache' : 'pose'
    const sujetVisible = suj && suj.jusqua > Date.now() && (mode === 'parle' || mode === 'repos') ? { nom: suj.nom, mots: suj.mots } : null
    const largeurScene = Math.max(240, Math.min(460, Math.round(((e.props as any)?.bodyColumns ?? 44) * 8.6)))
    const hauteurScene = Math.round((largeurScene * 3) / 4)
    const nom = reg.assistant
    const alt: Record<ModeSphere, string> = {
      repos: `${nom} attend`, ecoute: `${nom} écoute`, reflechit: `${nom} réfléchit`, parle: `${nom} parle`, erreur: `${nom} a un souci`, pause: `${nom} en pause`,
    }
    const motEtat = !reg.pret && et === 'attente' ? `Pour faire connaissance : « ${nom}, salut »` : MOT_ETAT[et]
    // fil d'actu et outils cote a cote ; sous 40 colonnes on les empile pour garder des lignes lisibles
    const cote = (((e.props as any)?.bodyColumns ?? 44) as number) >= 40
    const demi = cote ? '50%' : undefined
    const ouvert: OngletOutils | 'aucun' = ongO in OUTILS || ongO === 'aucun' ? ongO : 'visuel'

    return (
      <Box flexDirection="column" backgroundColor={C.fond} padding={1}>
        <Box flexDirection="row" alignItems="center" justifyContent="space-between">
          <Text color={C.vert} bold>{[...nom.toUpperCase()].join(' ')}</Text>
          <Box flexDirection="row" alignItems="center" gap="xs">
            <Button key="voix" plain onPress={() => void update($, voix, v => !v).then(async () => { if (!(await read($, voix))) await taire($) })}>
              <Text color={parle ? C.vert : C.texte2}>{parle ? '🔊 voix' : '🔇 muet'}</Text>
            </Button>
            <Button key="taire" plain onPress={() => void taire($)}>
              <Text color={C.texte2}>⏹</Text>
            </Button>
          </Box>
        </Box>

        <Box flexDirection="column" alignItems="center" marginTop={1}>
          {plein ? null : Svg ? (
            <Svg key="sphere" source={sceneSvg(mode, sujetVisible, 'R', 'N', numMonument, phase)} alt={alt[mode]} width={largeurScene} height={hauteurScene} />
          ) : (
            <Text color={C.vert}>{et === 'reflechit' ? '( ◌ réfléchit… )' : '(  ●  )'}</Text>
          )}
          <Text color={et === 'erreur' ? C.rouge : C.texte2}>{motEtat}</Text>
        </Box>

        {aff ? (
          <Box key="zone" flexDirection="column" marginTop={1} backgroundColor={C.fond2} borderStyle="round" borderColor={C.vertSombre} padding={1}>
            <Box flexDirection="row" justifyContent="space-between">
              <Text color={C.vert} weight="semibold" size="footnote">{String(aff.titre || 'Affichage').toUpperCase()}</Text>
              <Button key="zone-fermer" plain onPress={() => void update($, affichage, () => null)}>
                <Text color={C.texte2} size="caption">fermer ✕</Text>
              </Button>
            </Box>
            {aff.elements.map((el, i) =>
              el.type === 'image' && el.svg && Svg ? (
                <Box key={'el-' + i} flexDirection="column" alignItems="center" marginTop={1}>
                  <Svg key={'img-' + i} source={el.svg} alt={el.legende || 'image'} width={taille(el, largeurImage, plein ? 460 : 260).l}
                    height={taille(el, largeurImage, plein ? 460 : 260).h} />
                  {el.legende ? <Text color={C.texte2} size="caption">{el.legende}</Text> : null}
                </Box>
              ) : (
                <Box key={'el-' + i} marginTop={1} flexDirection="column">
                  {String(el.texte || el.legende || '').split(/\r?\n/).filter(l => l.trim()).map((l, j) => (
                    <Text key={'l-' + i + '-' + j} color={C.texte} size="caption">{l.replace(/\*\*/g, '')}</Text>
                  ))}
                </Box>
              ),
            )}
          </Box>
        ) : (
          <Box key="bas" flexDirection={cote ? 'row' : 'column'} marginTop={1} gap="xs" alignItems={cote ? 'flex-start' : undefined}>
          <Box key="actu" flexDirection="column" width={demi} backgroundColor={C.fond2} borderStyle="round" borderColor={C.vertSombre} padding={1}>
            <Box flexDirection="row" justifyContent="space-between" alignItems="center">
              <Box flexDirection="row" gap="sm" flexWrap="wrap" flexShrink={1}>
                <Button key="onglet-fil" plain onPress={() => void update($, onglet, () => 'fil' as const)}>
                  <Text color={ong === 'fil' ? C.vert : C.texte2} weight="semibold" size="footnote">ACTU</Text>
                </Button>
                <Button key="onglet-taches" plain onPress={() => void update($, onglet, () => 'taches' as const)}>
                  <Text color={ong === 'taches' ? C.vert : C.texte2} weight="semibold" size="footnote">{'TÂCHES ' + compte.en_cours + '/' + compte.a_faire}</Text>
                </Button>
              </Box>
              <Button key="actu-maj" plain onPress={() => void rafraichir($)}>
                <Text color={C.texte2} size="caption">↻</Text>
              </Button>
            </Box>
            {ong === 'taches' ? (
              <Box key="kanban" flexDirection="column" marginTop={1}>
                <Box flexDirection="row" flexWrap="wrap" gap="xs">
                  {(['en_cours', 'a_faire', 'fait'] as Colonne[]).map(c => (
                    <Button key={'col-' + c} plain onPress={() => void update($, colTaches, () => c).then(() => update($, tachesTout, () => false))}>
                      <Text color={col === c ? C.vert : C.texte2} size="caption">{(col === c ? '● ' : '○ ') + NOM_COL[c] + ' ' + compte[c]}</Text>
                    </Button>
                  ))}
                </Box>
                {dansCol.length === 0 ? (
                  <Text color={C.texte2} size="caption" italic>{'Rien en « ' + NOM_COL[col] + ' ».'}</Text>
                ) : (
                  dansCol.slice(0, tout ? 60 : 8).map(t => (
                    <Box key={'t-' + t.id} flexDirection="row" justifyContent="space-between" gap="xs" marginTop={1}>
                      <Box flexDirection="column" flexShrink={1}>
                        <Text color={C.texte} size="caption">{court(t.titre, 110)}</Text>
                        <Text color={C.texte2} size="caption">{t.id + (t.projet ? ' · ' + t.projet : '')}</Text>
                      </Box>
                      <Box flexDirection="row" gap="xs">
                        {col !== 'a_faire' ? (
                          <Button key={'g-' + t.id} plain onPress={() => void deplacerTache($, t.id, col === 'fait' ? 'en_cours' : 'a_faire')}>
                            <Text color={C.texte2} size="caption">◀</Text>
                          </Button>
                        ) : null}
                        {col !== 'fait' ? (
                          <Button key={'d-' + t.id} plain onPress={() => void deplacerTache($, t.id, col === 'a_faire' ? 'en_cours' : 'fait')}>
                            <Text color={C.vert} size="caption">{col === 'a_faire' ? '▶' : '✓'}</Text>
                          </Button>
                        ) : null}
                      </Box>
                    </Box>
                  ))
                )}
                {dansCol.length > 8 ? (
                  <Button key="taches-tout" plain onPress={() => void update($, tachesTout, v => !v)}>
                    <Text color={C.texte2} size="caption">{tout ? 'moins ▲' : 'voir tout (' + dansCol.length + ') ▼'}</Text>
                  </Button>
                ) : null}
              </Box>
            ) : actus.length === 0 ? (
              <Text color={C.texte2} size="caption" italic>Rien de neuf pour l'instant.</Text>
            ) : (
              actus.slice(0, plus ? 25 : 8).map((a, i) => (
                cote ? (
                  <Box key={'a-' + i} flexDirection="column" marginTop={1}>
                    <Text color={a.alerte ? C.rouge : C.texte} size="caption">{a.icone + ' ' + court(a.texte, 90)}</Text>
                    <Text color={C.texte2} size="caption">{quand(a.quand)}</Text>
                  </Box>
                ) : (
                  <Box key={'a-' + i} flexDirection="row" justifyContent="space-between" gap="xs" marginTop={i ? 0 : 1}>
                    <Box flexDirection="column" flexShrink={1}>
                      <Text color={a.alerte ? C.rouge : C.texte} size="caption">{a.icone + ' ' + court(a.texte, 140)}</Text>
                    </Box>
                    <Text color={C.texte2} size="caption">{quand(a.quand)}</Text>
                  </Box>
                )
              ))
            )}
            {ong === 'fil' && actus.length > 8 ? (
              <Button key="actu-plus" plain onPress={() => void update($, actuPlus, v => !v)}>
                <Text color={C.texte2} size="caption">{plus ? 'moins ▲' : `voir plus (${Math.min(25, actus.length) - 8}) ▼`}</Text>
              </Button>
            ) : null}
          </Box>
          {/* la boite a outils, a droite du fil d'actu */}
          <Box key="outils" flexDirection="column" width={demi} backgroundColor={C.fond2} borderStyle="round" borderColor={C.vertSombre} padding={1}>
            <Text color={C.texte2} weight="semibold" size="footnote">OUTILS</Text>
            {(Object.keys(OUTILS) as OngletOutils[]).map(k => (
              <Box key={'tiroir-' + k} flexDirection="column" marginTop={1}>
                <Button key={'outils-' + k} plain onPress={() => void update($, ongletOutils, v => (v === k ? 'aucun' : k))}>
                  <Text color={ouvert === k ? C.vert : C.texte} weight="semibold" size="caption">
                    {(ouvert === k ? '▾  ' : '▸  ') + OUTILS[k].nom + (ouvert === k ? '' : '  · ' + OUTILS[k].lignes.length)}
                  </Text>
                </Button>
                {ouvert === k
                  ? OUTILS[k].lignes.map((o, i) => (
                      <Box key={'o-' + k + '-' + i} flexDirection="column" marginTop={1} paddingLeft={2}>
                        <Button key={'outil-' + k + '-' + i} plain onPress={() => void Promise.resolve($.prompt.fill({ text: o.texte })).catch(() => {})}>
                          <Text color={C.vert} size="caption">{o.titre}</Text>
                        </Button>
                        <Text color={C.texte2} size="caption">{o.aide}</Text>
                      </Box>
                    ))
                  : null}
              </Box>
            ))}
            <Box marginTop={1}>
              <Text color={C.texte2} size="caption" italic>Un clic écrit la commande dans la saisie, sans l'envoyer.</Text>
            </Box>
          </Box>
          </Box>
        )}

        {ch ? (
          <Text color={ch.erreur ? C.rouge : C.texte2} size="caption">
            {ch.erreur ? '⚠ ' + ch.erreur : `🏰 château : ${ch.pieces.reduce((s, p) => s + p.n, 0)} fiches`}
          </Text>
        ) : null}

        {Input ? (
          <Box marginTop={1} flexDirection="column">
            <Input key={'saisie-' + nSaisie} placeholder={`Écrire à ${nom}…`} submitLabel="➤" rows={1} onSubmit={(v: string) => void envoyer($, v)} />
          </Box>
        ) : null}
      </Box>
    )
  })
}
