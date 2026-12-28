import type { Host } from '../data/types'

const CASES_KEY = 'scarab.cases.v1'
const RECENT_KEY = 'scarab.recent.v1'
const PENDING_KEY = 'scarab.pending.v1'
// Data written before the rename to 圣甲虫宠检 remains readable and is copied
// forward automatically.
const LEGACY_CASES_KEY = 'chongjian.cases.v1'
const LEGACY_RECENT_KEY = 'chongjian.recent.v1'
const LEGACY_PENDING_KEY = 'chongjian.pending.v1'

export type CaseStatus = 'pending' | 'confirmed' | 'excluded'
export type PatientSpecies = Host | 'other'

export interface CaseRecord {
  id: string
  createdAt: string
  updatedAt: string
  patientName: string
  caseNo: string
  species: PatientSpecies
  breed: string
  age: string
  weight: string
  sampleType: string
  method: string
  parasiteIds: string[]
  status: CaseStatus
  notes: string
  doctor: string
}

export interface PendingPrefill {
  parasiteId?: string
  sampleType?: string
  method?: string
  notes?: string
  fromIdentify?: boolean
}

export const CASE_STATUS_META: Record<CaseStatus, { label: string; color: string; bg: string }> = {
  pending: { label: '待复核', color: '#8A5A09', bg: '#FFF3D9' },
  confirmed: { label: '已确认', color: '#0B6B43', bg: '#E1F5EB' },
  excluded: { label: '已排除', color: '#5B708A', bg: '#EDF2F7' },
}

export const SPECIES_LABEL: Record<PatientSpecies, string> = {
  dog: '犬',
  cat: '猫',
  other: '其他',
}

function readJson<T>(key: string, fallback: T, legacyKey?: string): T {
  try {
    let raw = localStorage.getItem(key)
    let fromLegacy = false
    if (!raw && legacyKey) {
      raw = localStorage.getItem(legacyKey)
      fromLegacy = Boolean(raw)
    }
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as T
    if (fromLegacy) {
      try {
        localStorage.setItem(key, raw)
      } catch {
        /* keep the legacy value readable even if migration cannot be persisted */
      }
    }
    return parsed
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function newCaseId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    try {
      return crypto.randomUUID()
    } catch {
      /* fall through */
    }
  }
  return `case-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function loadCases(): CaseRecord[] {
  const data = readJson<unknown>(CASES_KEY, [], LEGACY_CASES_KEY)
  if (!Array.isArray(data)) return []
  return data.filter((item): item is CaseRecord => Boolean(item && typeof item === 'object' && 'id' in item))
}

export function persistCases(cases: CaseRecord[]): boolean {
  return writeJson(CASES_KEY, cases)
}

export function loadRecent(): string[] {
  const data = readJson<unknown>(RECENT_KEY, [], LEGACY_RECENT_KEY)
  return Array.isArray(data) ? data.filter((x): x is string => typeof x === 'string').slice(0, 6) : []
}

export function pushRecent(parasiteId: string): void {
  const next = [parasiteId, ...loadRecent().filter((id) => id !== parasiteId)].slice(0, 6)
  writeJson(RECENT_KEY, next)
}

export function setPendingPrefill(prefill: PendingPrefill | null): void {
  if (prefill) writeJson(PENDING_KEY, prefill)
  else {
    try {
      localStorage.removeItem(PENDING_KEY)
      localStorage.removeItem(LEGACY_PENDING_KEY)
    } catch {
      /* ignore */
    }
  }
}

export function takePendingPrefill(): PendingPrefill | null {
  const value = readJson<PendingPrefill | null>(PENDING_KEY, null, LEGACY_PENDING_KEY)
  setPendingPrefill(null)
  return value && typeof value === 'object' ? value : null
}

export function todayInputValue(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
  } catch {
    return iso
  }
}
