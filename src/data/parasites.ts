import { ARTHROPODS } from './arthropods'
import { CESTODES } from './cestodes'
import { NEMATODES } from './nematodes'
import { PROTOZOA } from './protozoa'
import { TREMATODES } from './trematodes'
import type { Category, Host, Parasite, RiskLevel } from './types'

export const PARASITES: Parasite[] = [...NEMATODES, ...CESTODES, ...TREMATODES, ...PROTOZOA, ...ARTHROPODS]

export interface CategoryMeta {
  label: string
  en: string
  accent: string
  soft: string
  description: string
}

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  nematode: {
    label: '线虫',
    en: 'Nematoda',
    accent: '#2563A6',
    soft: '#E7F0FA',
    description: '蛔虫、钩虫、鞭虫、心丝虫与眼线虫等',
  },
  cestode: {
    label: '绦虫',
    en: 'Cestoda',
    accent: '#5B54B3',
    soft: '#EEEDFB',
    description: '复孔绦虫、带绦虫、棘球绦虫与迭宫绦虫等',
  },
  trematode: {
    label: '吸虫',
    en: 'Trematoda',
    accent: '#0E7F86',
    soft: '#E3F4F5',
    description: '华支睾吸虫、日本血吸虫等食源性/疫水传播吸虫',
  },
  protozoa: {
    label: '原虫',
    en: 'Protozoa',
    accent: '#A5651A',
    soft: '#FBF0DF',
    description: '贾第虫、球虫、弓形虫、巴贝斯虫、利什曼原虫等',
  },
  arthropod: {
    label: '节肢动物',
    en: 'Arthropoda',
    accent: '#8A4B3B',
    soft: '#F8E9E4',
    description: '蚤、蜱、耳痒螨、蠕形螨、疥螨与虱等',
  },
}

export const CATEGORY_ORDER: Category[] = ['nematode', 'cestode', 'trematode', 'protozoa', 'arthropod']

export const HOST_META: Record<Host, { label: string; full: string }> = {
  dog: { label: '犬', full: '犬' },
  cat: { label: '猫', full: '猫' },
}

export const RISK_META: Record<RiskLevel, { label: string; color: string; bg: string }> = {
  high: { label: '重点防控', color: '#A6321B', bg: '#FCECE7' },
  moderate: { label: '需要关注', color: '#8A5A09', bg: '#FFF3D9' },
  low: { label: '常规管理', color: '#1E5A8A', bg: '#E8F1F9' },
}

/** Quick clinical clues used for “按症状查虫”. */
export const SYMPTOM_CLUES = ['腹泻', '贫血', '皮肤瘙痒', '咳嗽', '消瘦', '呕吐', '黄疸', '神经症状', '眼部症状']

export function getParasite(id: string | undefined): Parasite | undefined {
  if (!id) return undefined
  return PARASITES.find((p) => p.id === id)
}

export function getSimilar(p: Parasite, count = 3): Parasite[] {
  return p.similar
    .map((id) => getParasite(id))
    .filter((x): x is Parasite => Boolean(x))
    .slice(0, count)
}

export function getAllDrugOptions(includeNoDose = false) {
  const seen = new Map<string, Parasite['treatment']['first'][number] & { indications: string[] }>()
  for (const p of PARASITES) {
    for (const opt of [...p.treatment.first, ...p.treatment.alternatives]) {
      if (!includeNoDose && !opt.dosing) continue
      const existing = seen.get(opt.id)
      if (existing) {
        if (!existing.indications.includes(p.name)) existing.indications.push(p.name)
      } else {
        seen.set(opt.id, { ...opt, indications: [p.name] })
      }
    }
  }
  return [...seen.values()]
}

export const CATEGORY_COUNTS = PARASITES.reduce<Record<string, number>>((acc, p) => {
  acc[p.category] = (acc[p.category] ?? 0) + 1
  acc.all = (acc.all ?? 0) + 1
  return acc
}, {})

export const ZOONOTIC_COUNT = PARASITES.filter((p) => p.zoonotic).length
export const DOG_COUNT = PARASITES.filter((p) => p.hosts.includes('dog')).length
export const CAT_COUNT = PARASITES.filter((p) => p.hosts.includes('cat')).length
export const TREATMENT_COUNT = PARASITES.filter((p) => p.treatment.first.length > 0 || p.treatment.alternatives.length > 0).length
