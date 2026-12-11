export type NomSujet = 'meca' | 'bio' | 'maths' | 'argent' | 'personne' | 'animaux' | 'meteo' | 'lieu' | 'agenda' | 'musique' | 'sante' | 'doc'

export type Etat = 'attente' | 'reflechit' | 'erreur'

export type Ligne = { qui: 'toi' | 'archi'; texte: string; heure: string }

export type Fiche = { piece: string; nom: string; mtimeMs: number }

export type Chateau = {
  pieces: { piece: string; n: number }[]
  recentes: Fiche[]
  outils: string[]
  fdr: number
  erreur?: string
  lu: number
}

// le reglage choisi au premier lancement : ~/Archi/config.json
export type Reglage = { assistant: string; utilisateur: string; tutoiement: boolean; pret: boolean }

export type Actu = { quand: number; source: string; icone: string; texte: string; alerte?: boolean }

export type Colonne = 'a_faire' | 'en_cours' | 'fait'
export type Tache = { id: string; titre: string; projet: string; colonne: Colonne; maj?: string }

declare module 'claude-code' {
  interface PluginState {
    'assistant-archi': {
      etat: Etat
      fil: Shaped<Ligne[]>
      chateau: Shaped<Chateau | null>
      reglage: Shaped<Reglage>
      saisie: number
      voix: boolean
      tourArchi: boolean
      parole: number
      sujet: Shaped<{ nom: NomSujet; mots: string[]; jusqua: number } | null>
      actu: Shaped<Actu[]>
      actuPlus: boolean
      onglet: 'fil' | 'taches'
      taches: Shaped<Tache[]>
      colTaches: Colonne
      tachesTout: boolean
      ongletOutils: 'visuel' | 'chantier' | 'methode' | 'aucun'
      affichage: Shaped<{ titre: string; plein?: boolean; elements: { type: 'texte' | 'image'; texte?: string; svg?: string; legende?: string; largeur?: number; hauteur?: number }[]; quand: number } | null>
    }
  }
}
