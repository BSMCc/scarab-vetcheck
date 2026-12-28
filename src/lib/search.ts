import { CATEGORY_META, PARASITES } from '../data/parasites'
import type { Category, Host, Parasite } from '../data/types'

export interface ParasiteFilter {
  query?: string
  host?: Host | 'all'
  category?: Category | 'all'
  zoonotic?: boolean
}

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[\s\u3000]+/g, '')
    .replace(/[·•.,，。;；:：、()（）"'“”‘’\-_/\\]/g, '')
}

function fieldScore(p: Parasite, token: string): number {
  const name = normalizeText(p.name)
  if (name === token) return 14
  if (name.includes(token)) return 10
  if (p.aliases.some((a) => normalizeText(a) === token)) return 9
  if (p.aliases.some((a) => normalizeText(a).includes(token))) return 7
  if (normalizeText(p.latin).includes(token)) return 7
  if (normalizeText(p.en).includes(token)) return 5
  if (normalizeText(CATEGORY_META[p.category].label).includes(token)) return 4
  if (p.symptoms.some((s) => normalizeText(s).includes(token))) return 4
  if (normalizeText(p.summary).includes(token)) return 3
  if (p.sites.some((s) => normalizeText(s).includes(token))) return 3
  if (p.zoonotic && ['人兽共患', '人畜共患', 'zoonotic', '人畜'].some((k) => token.includes(k))) return 4
  const other = [
    ...p.transmission,
    ...p.diagnosis.map((d) => d.label),
    ...p.diagnosis.map((d) => d.detail),
    ...p.morphology.hallmarks,
    ...p.morphology.pitfalls,
    ...p.prevention,
    ...p.keyPoints,
    ...(p.zoonosisNote ? [p.zoonosisNote] : []),
    ...p.treatment.first.map((d) => d.drug),
    ...p.treatment.alternatives.map((d) => d.drug),
  ]
  let best = 0
  for (const value of other) {
    const norm = normalizeText(value)
    if (norm.includes(token)) best = Math.max(best, 1.5)
  }
  return best
}

export function searchParasites(filter: ParasiteFilter = {}): Parasite[] {
  const q = normalizeText(filter.query ?? '')
  // Chinese clinical shorthand often differs from textbook wording.
  const SYNONYMS: Record<string, string[]> = {
    皮肤瘙痒: ['瘙痒', '抓挠', '痒'],
    拉肚子: ['腹泻'],
    拉稀: ['腹泻'],
    软便: ['腹泻'],
    发烧: ['发热'],
    抽搐: ['神经症状', '惊厥'],
    尿血: ['血尿', '血红蛋白尿'],
    没精神: ['精神沉郁', '虚弱'],
    人畜共患: ['人兽共患'],
  }
  const searchTerms = q ? [q, ...(SYNONYMS[q] ?? [])] : []
  let list = PARASITES.filter((p) => {
    if (filter.host && filter.host !== 'all' && !p.hosts.includes(filter.host)) return false
    if (filter.category && filter.category !== 'all' && p.category !== filter.category) return false
    if (filter.zoonotic && !p.zoonotic) return false
    return true
  })
  if (searchTerms.length) {
    const scored = list
      .map((p) => ({
        p,
        score: Math.max(...searchTerms.map((term) => fieldScore(p, term))),
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.p.priority - b.p.priority || a.p.name.localeCompare(b.p.name, 'zh'))
    return scored.map((x) => x.p)
  }
  // No query: keep the knowledge-base order (grouped by taxonomic category,
  // then clinical priority) so browsing feels stable and deliberate.
  return list
}

export function filterDrugsBySpecies<T extends { species: Host[] }>(options: T[], host: Host | 'all'): T[] {
  if (host === 'all') return options
  return options.filter((o) => o.species.includes(host))
}
