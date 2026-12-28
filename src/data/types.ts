export type Host = 'dog' | 'cat'
export type Category = 'nematode' | 'cestode' | 'trematode' | 'protozoa' | 'arthropod'
export type RiskLevel = 'high' | 'moderate' | 'low'
export type SourceKey = 'esccap' | 'capc' | 'merck' | 'ahs' | 'woah' | 'fecava' | 'plumb' | 'textbook' | 'who'

export interface Dosing {
  /** Lower bound of the per-dose mg/kg range. */
  minMgPerKg: number
  /** Upper bound of the per-dose mg/kg range. */
  maxMgPerKg: number
  /** Absolute per-administration cap, when the label defines one. */
  maxTotalMg?: number
  /** Optional patient body-weight note printed by the calculator. */
  weightNote?: string
}

export interface DrugOption {
  id: string
  drug: string
  drugEn?: string
  species: Host[]
  doseText: string
  duration: string
  notes?: string
  dosing?: Dosing
  /** Label/advisory status shown in the UI. */
  evidence?: 'label' | 'guideline' | 'off-label'
}

export interface DiagnosticTest {
  label: string
  detail: string
}

export interface Morphology {
  specimen: string
  size: string
  hallmarks: string[]
  pitfalls: string[]
}

export interface TreatmentPlan {
  first: DrugOption[]
  alternatives: DrugOption[]
  supportive: string[]
  cautions: string[]
}

export interface Parasite {
  id: string
  name: string
  latin: string
  en: string
  aliases: string[]
  category: Category
  hosts: Host[]
  risk: RiskLevel
  zoonotic: boolean
  zoonosisNote?: string
  summary: string
  sites: string[]
  transmission: string[]
  symptoms: string[]
  prepatent?: string
  diagnosis: DiagnosticTest[]
  morphology: Morphology
  treatment: TreatmentPlan
  prevention: string[]
  followUp: string[]
  publicHealth?: string
  keyPoints: string[]
  refs: SourceKey[]
  similar: string[]
  priority: number
}
