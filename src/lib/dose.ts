import type { DrugOption } from '../data/types'

export interface DoseResult {
  minTotalMg: number
  maxTotalMg: number
  capped: boolean
  /** Optional tablet/capsule count for a user-supplied product strength. */
  minUnits?: number
  maxUnits?: number
  strength?: number
}

export function roundDose(value: number): number {
  if (value >= 100) return Math.round(value)
  if (value >= 10) return Math.round(value * 10) / 10
  return Math.round(value * 100) / 100
}

export function formatMg(value: number): string {
  if (!Number.isFinite(value)) return '—'
  if (value >= 100) return value.toFixed(0)
  if (value >= 10) return (Math.round(value * 10) / 10).toFixed(1).replace(/\.0$/, '')
  return (Math.round(value * 100) / 100).toString()
}

/**
 * Linear mg/kg → mg conversion using the protocol's per-administration basis.
 * This is intentionally a pure arithmetic helper: no dose is inferred for
 * protocols that do not carry a structured mg/kg basis.
 */
export function computeDose(option: DrugOption, weightKg: number, tabletStrength?: number): DoseResult | null {
  if (!option.dosing) return null
  if (!Number.isFinite(weightKg) || weightKg <= 0) return null
  const { minMgPerKg, maxMgPerKg, maxTotalMg } = option.dosing
  let minTotalMg = minMgPerKg * weightKg
  let maxTotalMgCalc = maxMgPerKg * weightKg
  let capped = false
  if (typeof maxTotalMg === 'number' && Number.isFinite(maxTotalMg)) {
    if (maxTotalMgCalc > maxTotalMg) {
      capped = true
      maxTotalMgCalc = maxTotalMg
    }
    if (minTotalMg > maxTotalMg) {
      capped = true
      minTotalMg = maxTotalMg
    }
  }
  const result: DoseResult = {
    minTotalMg: roundDose(minTotalMg),
    maxTotalMg: roundDose(maxTotalMgCalc),
    capped,
  }
  if (typeof tabletStrength === 'number' && Number.isFinite(tabletStrength) && tabletStrength > 0) {
    result.strength = tabletStrength
    result.minUnits = Math.round((minTotalMg / tabletStrength) * 100) / 100
    result.maxUnits = Math.round((maxTotalMgCalc / tabletStrength) * 100) / 100
  }
  return result
}
