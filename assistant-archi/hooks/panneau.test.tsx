import { expect, mock, test } from 'claude-code/testing'
import { sceneSvg } from './scene'

const PANE = {
  plugin: 'assistant-archi',
  component: 'Pane',
  requestId: 'assistant-archi',
  props: { title: 'Archi', isFocused: false, bodyColumns: 44, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} },
} as const

const MAISON = 'C:/Users/Camille'
const CH = MAISON + '/Archi'

// un disque en memoire : le modele du chateau (dans le plugin) et ce qui existe deja chez l'ami
function disque(on: any, fichiers: Record<string, string>, ecrits: string[], plateforme = 'windows', env0: Record<string, string> = { USERPROFILE: 'C:\\Users\\Camille' }) {
  const modele: Record<string, string> = {
    'memoire/Château.md': '# Le Château',
    'memoire/moi/Moi.md': '# Moi',
    'memoire/taches.json': '{"taches": []}',
    'pc/fil/fil.jsonl': '',
  }
  const norm = (p: string) => String(p).replace(/\\/g, '/')
  const modeleDe = (p: string) => { const i = norm(p).indexOf('/chateau_modele'); return i < 0 ? null : norm(p).slice(i + '/chateau_modele'.length).replace(/^\//, '') }
  let horloge = 1000
  const mtimes: Record<string, number> = {}
  on('env.get', (_: any, e: any) => ({ value: env[e.name] }))
  let env: Record<string, string> = plateforme === 'windows' ? { OS: 'Windows_NT', ...env0 } : env0
  on('fs.list', (_: any, e: any) => {
    const m = modeleDe(e.path)
    const src = m === null ? fichiers : modele
    const dossier = m === null ? norm(e.path) : m
    const pre = dossier ? dossier + '/' : ''
    const noms = new Map<string, string>()
    for (const k of Object.keys(src)) {
      if (!k.startsWith(pre)) continue
      const reste = k.slice(pre.length)
      const [tete, ...suite] = reste.split('/')
      noms.set(tete, suite.length ? 'dir' : 'file')
    }
    if (!noms.size) throw new Error('absent : ' + e.path)
    return { value: [...noms].map(([name, kind]) => ({ name, kind, size: 1, mtimeMs: mtimes[pre + name] ?? 1, isLink: false })) as any }
  })
  on('fs.exists', (_: any, e: any) => ({ value: Object.keys(fichiers).some(k => k === norm(e.path) || k.startsWith(norm(e.path) + '/')) }))
  on('fs.read', (_: any, e: any) => {
    const m = modeleDe(e.path)
    const v = m === null ? fichiers[norm(e.path)] : modele[m]
    if (v === undefined) throw new Error('absent : ' + e.path)
    return { value: v }
  })
  on('fs.stat', (_: any, e: any) => {
    if (fichiers[norm(e.path)] === undefined) throw new Error('absent')
    return { value: { mtimeMs: mtimes[norm(e.path)] ?? 1, kind: 'file', size: 1 } as any }
  })
  on('fs.write', (_: any, e: any) => {
    fichiers[norm(e.path)] = e.text
    mtimes[norm(e.path)] = ++horloge
    ecrits.push(norm(e.path))
    return { value: undefined }
  })
  on('command.register', () => ({ value: { command: 'panneau-assistant' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.toast', () => ({ value: undefined }))
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  on('turn.start', (_: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', (_: any, e: any) => ({ text: e.answer }))
}

test('premier lancement : le chateau est pose dans ~/Archi, sans rien ecraser, et le panneau invite a faire connaissance', async ($, on) => {
  const fichiers: Record<string, string> = { [CH + '/memoire/moi/Moi.md']: 'MA VERSION' }
  const ecrits: string[] = []
  disque(on, fichiers, ecrits)
  const clock = mock.clock(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await clock.advance(100)
  await clock.settle()
  expect(ecrits).toContain(CH + '/memoire/Château.md')
  expect(ecrits).toContain(CH + '/memoire/taches.json')
  expect(ecrits).not.toContain(CH + '/memoire/moi/Moi.md')
  expect(fichiers[CH + '/memoire/moi/Moi.md']).toBe('MA VERSION')
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: 'A R C H I' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /Pour faire connaissance : « Archi, salut »/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /Château créé/ })).toBeDefined()
  await ui.unmount()
})

test('le nom choisi (config.json) donne le titre, le prefixe des messages et la consigne orale', async ($, on) => {
  const fichiers: Record<string, string> = {
    [CH + '/config.json']: '{"assistant": "Jarvis", "utilisateur": "Camille", "tutoiement": false}',
    [CH + '/memoire/Château.md']: 'x',
  }
  const envoyes: string[] = []
  disque(on, fichiers, [])
  on('prompt.submit', (_: any, e: any) => { envoyes.push(e.text); return { text: e.text } })
  on('prompt.compose', () => ({ sections: [] }))
  const clock = mock.clock(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await clock.advance(100)
  await clock.settle()
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: 'J A R V I S' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: 'Je suis là.' })).toBeDefined()
  await ui.input({ key: 'saisie-0', text: 'quoi de neuf ?' })
  expect(envoyes.at(-1)).toBe('Jarvis, quoi de neuf ?')
  const r: any = await $.prompt.compose({ sections: [], model: 'claude-opus-5-5', promptModel: 'claude-opus-5-5', surfaces: ['desktop'], tools: [], outputStyle: null, traits: [] } as any)
  const consigne = r.sections.find((s: any) => s.id === 'assistant-archi:parler-dabord')?.text ?? ''
  expect(consigne).toContain('commence par « Jarvis »')
  expect(consigne).toContain('vouvoyant')
  expect(consigne).not.toContain('Premier lancement')
  await ui.unmount()
})

test('macOS : chateau dans $HOME/Archi, voix du systeme avec la voix francaise', async ($, on) => {
  const fichiers: Record<string, string> = {
    '/Users/sam/Archi/config.json': '{"assistant": "Archi", "utilisateur": "Sam"}',
    '/Users/sam/Archi/memoire/Château.md': 'x',
  }
  const dits: any[] = []
  const lances: string[] = []
  disque(on, fichiers, [], 'macos', { HOME: '/Users/sam' })
  on('audio.speak', (_: any, e: any) => { dits.push(e); return { value: { via: 'system' } } })
  on('process.run', (_: any, e: any) => { lances.push(String(e.argv?.[0])); return { value: { exitCode: 0, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } } })
  const clock = mock.clock(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await clock.advance(100)
  await clock.settle()
  await $.turn.start({ text: 'Archi, ça va ?', turnId: 't1' })
  await $.turn.complete({ answer: '🔊 Oui, tout roule.\nTout va bien.', durationMs: 5, isAborted: false, turnId: 't1', reason: 'answer' } as any)
  await clock.advance(50)
  await clock.settle()
  expect(dits.map(d => d.text)).toEqual(['Oui, tout roule.'])
  expect(dits[0].options?.voice ?? dits[0].voice).toBe('Thomas')
  expect(lances.filter(a => a.includes('powershell'))).toEqual([])
})

test('taches : une carte deplacee depuis le panneau est ecrite dans taches.json', async ($, on) => {
  const fichiers: Record<string, string> = {
    [CH + '/config.json']: '{"assistant": "Archi", "utilisateur": "Camille"}',
    [CH + '/memoire/taches.json']: JSON.stringify({ version: 1, taches: [
      { id: 't001', titre: 'Revoir le rapport d audit', projet: 'Client A', colonne: 'a_faire', maj: '2026-11-28T10:00:00' },
      { id: 't002', titre: 'Mettre a jour le pare-feu', projet: 'Labo', colonne: 'en_cours', maj: '2026-11-28T09:00:00' },
    ] }),
  }
  disque(on, fichiers, [])
  const clock = mock.clock(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await clock.advance(100)
  await clock.settle()
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: 'TÂCHES 1/1' })).toBeDefined()
  await ui.press({ key: 'onglet-taches' })
  await ui.press({ key: 'col-a_faire' })
  await ui.press({ key: 'd-t001' })
  await clock.advance(100)
  await clock.settle()
  const t = JSON.parse(fichiers[CH + '/memoire/taches.json']).taches.find((x: any) => x.id === 't001')
  expect(t.colonne).toBe('en_cours')
  expect(await ui.find({ type: 'Text', text: 'TÂCHES 2/0' })).toBeDefined()
  await ui.unmount()
})

test('un nom qui finit par un accent (Chloé) et un config.json avec BOM : prefixe reconnu, pas de double nom', async ($, on) => {
  const fichiers: Record<string, string> = {
    [CH + '/config.json']: '﻿{"assistant": "Chloé", "utilisateur": "Camille"}',
    [CH + '/memoire/Château.md']: 'x',
  }
  const envoyes: string[] = []
  const dits: string[] = []
  disque(on, fichiers, [])
  on('prompt.submit', (_: any, e: any) => { envoyes.push(e.text); return { text: e.text } })
  on('process.run', (_: any, e: any) => { dits.push(String(e.stdin ?? e.init?.stdin ?? e.options?.stdin ?? '')); return { value: { exitCode: 0, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } } })
  const clock = mock.clock(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await clock.advance(100)
  await clock.settle()
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: 'C H L O É' })).toBeDefined()
  await ui.input({ key: 'saisie-0', text: 'Chloé, salut' })
  expect(envoyes.at(-1)).toBe('Chloé, salut')
  await $.turn.start({ text: 'Chloé, salut', turnId: 't1' })
  await $.turn.complete({ answer: '🔊 Bonjour Camille.\nSuite.', durationMs: 5, isAborted: false, turnId: 't1', reason: 'answer' } as any)
  await clock.advance(50)
  await clock.settle()
  expect(dits.filter(d => d)).toEqual(['Bonjour Camille.'])
  await ui.unmount()
})

test('Windows : PowerShell en panne (sortie 1) : repli sur la voix du systeme', async ($, on) => {
  const fichiers: Record<string, string> = { [CH + '/config.json']: '{"assistant": "Archi", "utilisateur": "Camille"}', [CH + '/memoire/Château.md']: 'x' }
  const systeme: string[] = []
  disque(on, fichiers, [])
  on('process.run', () => ({ value: { exitCode: 1, stdout: '', stderr: 'tue', isStdoutTruncated: false, isStderrTruncated: false } }))
  on('audio.speak', (_: any, e: any) => { systeme.push(e.text); return { value: { via: 'system' } } })
  const clock = mock.clock(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await clock.advance(100)
  await clock.settle()
  await $.turn.start({ text: 'Archi, raconte', turnId: 't1' })
  await $.turn.complete({ answer: '🔊 Une longue histoire.\nSuite.', durationMs: 5, isAborted: false, turnId: 't1', reason: 'answer' } as any)
  await clock.advance(50)
  await clock.settle()
  expect(systeme).toEqual(['Une longue histoire.'])
})

test('Windows : le bouton stop pendant que la voix parle : rien ne repart', async ($, on) => {
  const fichiers: Record<string, string> = { [CH + '/config.json']: '{"assistant": "Archi", "utilisateur": "Camille"}', [CH + '/memoire/Château.md']: 'x' }
  const systeme: string[] = []
  let finir: (v: any) => void = () => {}
  const scripts: string[] = []
  disque(on, fichiers, [])
  on('process.run', (_: any, e: any) => {
    const script = String((e.argv ?? []).at(-1))
    scripts.push(script.includes('SAPI') ? 'voix' : script.includes('lecture.pid') ? 'stop' : 'autre')
    if (script.includes('SAPI')) return new Promise(res => { finir = res }) // la voix parle jusqu'au stop
    finir({ value: { exitCode: 1, stdout: '', stderr: 'tue', isStdoutTruncated: false, isStderrTruncated: false } })
    return { value: { exitCode: 0, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
  })
  on('audio.speak', (_: any, e: any) => { systeme.push(e.text); return { value: { via: 'system' } } })
  const clock = mock.clock(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await clock.advance(100)
  await clock.settle()
  await $.turn.start({ text: 'Archi, raconte', turnId: 't1' })
  await $.turn.complete({ answer: '🔊 Une longue histoire.\nSuite.', durationMs: 5, isAborted: false, turnId: 't1', reason: 'answer' } as any)
  await clock.advance(50)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(scripts).toEqual(['voix'])
  await ui.press({ key: 'taire' })
  await clock.advance(50)
  await clock.settle()
  expect(scripts).toEqual(['voix', 'stop'])
  expect(systeme).toEqual([])
  await ui.unmount()
})

test('chateau neuf : le compteur ne compte pas les index des pieces', async ($, on) => {
  const fichiers: Record<string, string> = {
    [CH + '/config.json']: '{"assistant": "Archi", "utilisateur": "Camille"}',
    [CH + '/memoire/Château.md']: 'x',
    [CH + '/memoire/projets/Projets.md']: 'index',
    [CH + '/memoire/projets/audit_client.md']: 'fiche',
  }
  disque(on, fichiers, [])
  const clock = mock.clock(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await clock.advance(100)
  await clock.settle()
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /château : 1 fiches/ })).toBeDefined()
  await ui.unmount()
})

test('monuments en briques : debout au repos, aspires pendant la reflexion, le suivant recrache a la reponse', async () => {
  const noms = ['chichen', 'colisee', 'zeus', 'gizeh', 'poseidon', 'pantheon']
  noms.forEach((nom, i) => {
    const debout = sceneSvg('repos', null, 'R', 'N', i, 'pose')
    expect(debout).toContain(`data-monument="${nom}"`)
    expect(debout).not.toContain('@keyframes zn0') // debout, il ne bouge pas
    for (const [mode, ph] of [['reflechit', 'aspire'], ['parle', 'recrache']] as const) {
      const svg = sceneSvg(mode, null, 'R', 'N', i, ph)
      expect(svg).toContain('@keyframes zn0')
      expect(svg).toContain('prefers-reduced-motion')
      expect(svg.length).toBeLessThan(131072)
    }
  })
  expect(sceneSvg('repos', null, 'R', 'N', 7, 'pose')).toContain('data-monument="colisee"') // le numero tourne en boucle
  // les autres envols : la lettre A (A) et la galaxie (S, par defaut)
  for (const e of ['A', 'S'] as const) expect(sceneSvg('reflechit', null, 'R', e)).toContain('@keyframes zen')
  expect(sceneSvg('reflechit', null, 'R')).toContain('@keyframes zen')
  expect(sceneSvg('repos', null, 'R')).not.toContain(' zen"') // au repos, rien ne s'envole
})

test('mode Entree : une demande de session va dans la zone de saisie au lieu de partir', async ($, on) => {
  const fichiers: Record<string, string> = {
    [CH + '/config.json']: '{"assistant": "Jarvis", "utilisateur": "Camille", "tutoiement": true}',
    [CH + '/memoire/Château.md']: 'x',
  }
  const envoyes: string[] = []
  const remplis: string[] = []
  disque(on, fichiers, [])
  on('prompt.submit', (_: any, e: any) => { envoyes.push(e.text); return { text: e.text } })
  on('prompt.read', () => ({ value: { text: '', cursor: 0 } }) as any)
  on('prompt.fill', (_: any, e: any) => { remplis.push(e.text); return { isFilled: true, text: e.text, cursor: e.text.length } as any })
  const clock = mock.clock(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await clock.advance(100)
  await clock.settle()
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.input({ key: 'saisie-0', text: 'ouvre-moi une nouvelle session pour le jardin' })
  expect(remplis).toEqual(['Jarvis, ouvre-moi une nouvelle session pour le jardin'])
  expect(envoyes).toEqual([])
  await ui.input({ key: 'saisie-1', text: 'quoi de neuf ?' }) // un message ordinaire part toujours directement
  expect(envoyes.at(-1)).toBe('Jarvis, quoi de neuf ?')
  expect(remplis.length).toBe(1)
  await ui.unmount()
})

// ---------- envoi sur : rien ne se perd sans le dire ----------
function envoiQuiJette(on: any, fichiers: Record<string, string>, envois: any[], remplis: string[], jets: number) {
  disque(on, fichiers, [])
  on('prompt.submit', (_: any, e: any) => {
    envois.push({ text: e.text, wait: e.wait })
    return envois.length <= jets ? { drop: 'Stop' } : { text: e.text }
  })
  on('prompt.fill', (_: any, e: any) => { remplis.push(e.text); return { isFilled: true, text: e.text, cursor: e.text.length } as any })
}

const AMI = () => ({ [CH + '/config.json']: '{"assistant": "Archi", "utilisateur": "Camille"}', [CH + '/memoire/Château.md']: 'x' })

test('pendant un tour, le message entre dans le tour en cours (pas de file maison)', async ($, on) => {
  const envois: any[] = []
  envoiQuiJette(on, AMI(), envois, [], 0)
  const clock = mock.clock(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await clock.advance(100)
  await clock.settle()
  await $.turn.start({ text: 'Archi, une longue tache', turnId: 't1' })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.input({ key: 'saisie-0', text: 'non, attends' })
  await clock.advance(10)
  expect(envois.at(-1)).toEqual({ text: 'Archi, non, attends', wait: false })
  // un tour interrompu ne bloque rien : le message suivant part aussi, normalement
  await $.turn.complete({ answer: '', durationMs: 60000, isAborted: true, turnId: 't1', reason: 'aborted' } as any)
  await ui.input({ key: 'saisie-1', text: 'et maintenant ?' })
  await clock.advance(10)
  expect(envois.at(-1)?.text).toBe('Archi, et maintenant ?')
  await ui.unmount()
})

test('un message jete repart une fois ; jete deux fois, il attend dans la zone de saisie', async ($, on) => {
  const envois: any[] = []
  const remplis: string[] = []
  envoiQuiJette(on, AMI(), envois, remplis, 2)
  const clock = mock.clock(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await clock.advance(100)
  await clock.settle()
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.input({ key: 'saisie-0', text: 'premier' })
  await clock.advance(2000)
  await clock.settle()
  expect(envois.map(x => x.text)).toEqual(['Archi, premier', 'Archi, premier'])
  expect(remplis).toEqual(['Archi, premier'])
  await ui.unmount()
})

test('coupure : un message coupe avant toute reponse, dans les 4 s, est renvoye une seule fois', async ($, on) => {
  const envoyes: string[] = []
  disque(on, AMI(), [])
  on('prompt.submit', (_: any, e: any) => { envoyes.push(e.text); return { text: e.text } })
  const clock = mock.clock(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await clock.advance(100)
  await clock.settle()
  await $.turn.start({ text: 'Archi, le jardin.', turnId: 'c1' })
  await $.turn.complete({ answer: '', durationMs: 1700, isAborted: true, turnId: 'c1', reason: 'aborted' } as any)
  await clock.advance(10)
  expect(envoyes).toEqual(['Archi, le jardin.'])
  // coupe une deuxieme fois : on ne boucle pas
  await $.turn.start({ text: 'Archi, le jardin.', turnId: 'c2' })
  await $.turn.complete({ answer: '', durationMs: 1700, isAborted: true, turnId: 'c2', reason: 'aborted' } as any)
  // arrete apres 4 s, ou apres un debut de reponse : rien n'est renvoye
  await $.turn.start({ text: 'Archi, autre chose', turnId: 'c3' })
  await $.turn.complete({ answer: '', durationMs: 9000, isAborted: true, turnId: 'c3', reason: 'aborted' } as any)
  await $.turn.start({ text: 'Archi, encore', turnId: 'c4' })
  await $.turn.complete({ answer: 'Je comm', durationMs: 1000, isAborted: true, turnId: 'c4', reason: 'aborted' } as any)
  await clock.advance(10)
  expect(envoyes.length).toBe(1)
})

// ---------- boite a outils ----------
test('boite a outils : a cote du fil d actu ; un clic pre-remplit la saisie sans envoyer ; tiroirs', async ($, on) => {
  const envoyes: string[] = []
  const remplis: string[] = []
  disque(on, AMI(), [])
  on('prompt.submit', (_: any, e: any) => { envoyes.push(e.text); return { text: e.text } })
  on('prompt.fill', (_: any, e: any) => { remplis.push(e.text); return { isFilled: true, text: e.text, cursor: e.text.length } as any })
  const clock = mock.clock(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await clock.advance(100)
  await clock.settle()
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: 'ACTU' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: 'OUTILS' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: '/impeccable shape' })).toBeDefined()
  await ui.press({ key: 'outil-visuel-1' })
  await clock.advance(50)
  expect(remplis.at(-1)).toBe('/impeccable shape ')
  expect(envoyes).toEqual([])
  await ui.press({ key: 'outils-chantier' })
  expect(await ui.find({ type: 'Text', text: /préparer le chantier/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: '/impeccable shape' })).toBeUndefined()
  await ui.press({ key: 'outils-chantier' }) // recliquer referme
  expect(await ui.find({ type: 'Text', text: /préparer le chantier/ })).toBeUndefined()
  await ui.press({ key: 'outils-methode' })
  await ui.press({ key: 'outil-methode-0' })
  await clock.advance(50)
  expect(remplis.at(-1)).toBe('Interroge-moi sur ')
  expect(envoyes).toEqual([])
  await ui.unmount()
})

test('boite a outils : panneau tres etroit, fil et outils s empilent', async ($, on) => {
  disque(on, AMI(), [])
  const clock = mock.clock(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await clock.advance(100)
  await clock.settle()
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop', props: { ...PANE.props, bodyColumns: 30 } })
  expect(await ui.find({ type: 'Text', text: 'ACTU' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: '/impeccable init' })).toBeDefined()
  await ui.unmount()
})
