// sujet.ts - de quoi parle la reponse de l'assistant, pour que la sphere du panneau prenne la forme du sujet.
// La question compte double.

export type NomSujet = 'meca' | 'bio' | 'maths' | 'argent' | 'personne' | 'animaux' | 'meteo' | 'lieu' | 'agenda' | 'musique' | 'sante' | 'doc'
export type Sujet = { nom: NomSujet; mots: string[] }

const plat = (s: string) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')

const SUJETS: Record<NomSujet, string[]> = {
  meca: ['moteur', 'engrenage', 'mecani', 'voiture', 'velo', 'boulon', 'visser', 'frein', 'pneu', 'reparer', 'reparation', 'machine', 'garage', 'vidange', 'soudure', 'fraiseuse', 'perceuse'],
  bio: ['cellule', 'biolog', 'adn', 'bacteri', 'virus', 'molecul', 'chimie', 'vivant', 'evolution', 'genet', 'proteine', 'plante', 'botani', 'microbe', 'organisme'],
  maths: ['calcul', 'chiffre', 'nombre', 'pourcent', 'moyenne', 'equation', 'statisti', 'math', 'somme', 'total', 'multipli', 'divis', 'fraction', 'formule', 'probabilit'],
  argent: ['argent', 'euro', 'dollar', 'bourse', 'action', 'portefeuille', 'prix', 'budget', 'banque', 'impot', 'facture', 'salaire', 'depense', 'economi', 'loyer', 'paiement', 'credit', 'pret ', 'emprunt', 'interet', 'mensualit', 'amortissement', 'remboursement', 'epargne', 'assurance'],
  personne: ['ami', 'amie', 'copain', 'copine', 'pote', 'famille', 'maman', 'papa', 'mere', 'pere', 'frere', 'soeur', 'fils', 'fille', 'enfant', 'collegue', 'voisin', 'invite', 'gens', 'cousin', 'oncle', 'tante', 'grand-mere', 'grand-pere', 'copains'],
  animaux: ['chien', 'chat', 'oiseau', 'animal', 'animaux', 'cheval', 'poisson', 'veterinaire', 'chiot', 'chaton', 'loup', 'vache', 'lapin', 'hamster', 'perroquet', 'faune'],
  meteo: ['meteo', 'quel temps', 'pluie', 'pleut', 'pleuv', 'soleil', 'ensoleill', 'nuage', 'nuageux', 'neige', 'vent', 'temperature', 'degre', 'orage', 'averse', 'eclaircie', 'brouillard', 'canicule', 'froid', 'chaud'],
  lieu: ['adresse', 'itineraire', 'trajet', 'kilometre', 'route', 'carte', 'ville', 'village', 'quartier', 'aller a', 'se trouve', 'position', 'gps', 'chemin', 'distance', 'region', 'pays'],
  agenda: ['agenda', 'rendez-vous', 'rdv', 'calendrier', 'reunion', 'planning', 'rappel', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche', 'semaine prochaine', 'echeance', 'date'],
  musique: ['musique', 'chanson', 'concert', 'album', 'morceau', 'artiste', 'festival', 'dj', 'playlist', 'rap', 'techno', 'jazz', 'rock'],
  sante: ['sante', 'medecin', 'docteur', 'sommeil', 'dorm', 'sport', 'douleur', 'mal au', 'tension', 'malade', 'pharmac', 'coeur', 'regime', 'fatigue', 'hopital', 'dentiste', 'medicament', 'kine', 'symptome'],
  doc: ['pdf', 'document', 'fichier', 'dossier', 'fiche', 'rapport', 'compte rendu', 'tableau'],
}

function score(texte: string, debuts: string[]): number {
  let n = 0
  for (const d of debuts) {
    const re = new RegExp('(^|[^a-z])' + d.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')
    const m = texte.match(re)
    if (m) n += m.length
  }
  return n
}

export function devinerSujet(question: string, reponse: string): Sujet | null {
  const q = plat(question)
  const r = plat(reponse)
  const doc = (String(reponse) + ' ' + String(question)).match(/[\w\-À-ÿ]{2,60}\.(pdf|docx?|xlsx?|png|jpg|txt|md)\b/i)
  let nom: NomSujet | '' = doc ? 'doc' : ''
  if (!nom) {
    let haut = 0
    for (const [s, l] of Object.entries(SUJETS) as [NomSujet, string[]][]) {
      const v = 2 * score(q, l) + score(r, l)
      if (v > haut) {
        haut = v
        nom = s
      }
    }
    if (haut < 2) nom = ''
  }
  if (!nom) return null
  return { nom, mots: motsCles(reponse, nom) }
}

const VIDES = new Set(
  plat(
    'alors aussi avec avoir avant apres bien cela cette celle ceux comme comment dans depuis donc elle elles encore entre etre fait faire faut juste leur leurs mais meme moins notre nous parce pendant peut peux plus pour pourquoi quand quel quelle quelque sans selon sont sous suis sur tout toute toutes tous tres trop vers voici voila votre vous archi oui non merci bonjour salut cest quil quelle tu as est ont une des les aux par pas que qui ses tes mes ton mon ma ta sa ce cet il ils je on un le la du de et ou en au si ne se lui y a',
  ).split(' '),
)

// mots-cles : nombres avec unite, noms propres, puis les mots longs les plus parlants (4 au plus)
export function motsCles(reponse: string, nom: NomSujet): string[] {
  const cles = SUJETS[nom] || []
  const t = String(reponse || '')
    .split('\n')
    .filter(l => !l.trim().startsWith('🔊'))
    .join(' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/[*#_>|]/g, ' ')
  const pris: string[] = []
  const vus = new Set<string>()
  const ajouter = (w: string) => {
    w = w.trim().replace(/^[^\wÀ-ÿ€$£¥₿%−-]+|[^\wÀ-ÿ€$£¥₿%°]+$/g, '')
    const k = plat(w)
    if (!w || w.length > 18 || vus.has(k)) return
    vus.add(k)
    pris.push(w)
  }
  // un nombre colle passe d'un bloc
  for (const m of t.matchAll(/[−-]?(?:\d{1,3}(?:[\s  ]\d{3})+|\d+)(?:[.,]\d+)?(?:\s?(?:h\s?\d{2}|°\s?C|%|€|\$|£|km|kg|min|ans?|jours?|euros?|dollars?)(?![\wÀ-ÿ]))?/gi)) {
    if (/^[−-]?\d{1,2}$/.test(m[0].trim())) continue
    ajouter(m[0].replace(/\s+/g, ' ').replace(/ euros?$/i, ' €').replace(/ dollars?$/i, ' $'))
    if (pris.length >= 2) break
  }
  for (const m of t.matchAll(/(?<![.!?:]\s|^)\b([A-ZÀ-Ý][a-zà-ÿ]{2,}(?:[- ][A-ZÀ-Ý][a-zà-ÿ]{2,})?)/g)) {
    if (VIDES.has(plat(m[1]))) continue
    ajouter(m[1])
    if (pris.length >= 3) break
  }
  const compte = new Map<string, number>()
  for (const w of t.split(/[^A-Za-zÀ-ÿ'-]+/)) {
    const k = plat(w).replace(/^[a-z]'/, '')
    if (k.length < 5 || VIDES.has(k)) continue
    const cw = w.replace(/^[A-Za-z]'/, '').toLowerCase()
    compte.set(cw, (compte.get(cw) || 0) + 1 + k.length / 20 + (cles.some(c => k.startsWith(c.trim())) ? 3 : 0))
  }
  for (const [w] of [...compte.entries()].sort((a, b) => b[1] - a[1])) {
    if (pris.length >= 4) break
    ajouter(w)
  }
  return pris.slice(0, 4)
}
