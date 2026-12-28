import { useEffect, useMemo, useState } from 'react'
import { Calculator, Info, PawPrint, Scale, ShieldAlert } from 'lucide-react'
import type { DrugOption, Host } from '../data/types'
import { computeDose, formatMg } from '../lib/dose'
import { HostBadges } from './ParasiteCard'

export type CalculatorOption = DrugOption & { indications?: string[] }

const EVIDENCE_LABEL: Record<NonNullable<DrugOption['evidence']>, string> = {
  label: '说明书内',
  guideline: '指南推荐',
  'off-label': '超说明书/经验方案',
}

export function DoseResultBlock({ option, weight, strength }: { option: CalculatorOption; weight: number | null; strength?: number }) {
  if (weight === null || !Number.isFinite(weight) || weight <= 0) {
    return (
      <div className="dose-placeholder">
        <Scale size={26} aria-hidden />
        <p>输入实际体重后，将按 mg/kg 显示每次给药总量。</p>
        <span>换算仅用于核对，不替代处方审核与说明书。</span>
      </div>
    )
  }
  const result = computeDose(option, weight, strength)
  if (!result) return <div className="dose-placeholder">该方案未提供结构化 mg/kg 数值，请按说明文字与产品说明书执行。</div>
  const { minMgPerKg, maxMgPerKg } = option.dosing!
  const isRange = Math.abs(result.maxTotalMg - result.minTotalMg) > 0.001
  const doseLabel = isRange ? `${formatMg(result.minTotalMg)}–${formatMg(result.maxTotalMg)} mg` : `${formatMg(result.maxTotalMg)} mg`
  const rangeText = minMgPerKg === maxMgPerKg ? `${minMgPerKg}` : `${minMgPerKg}–${maxMgPerKg}`
  return (
    <div className="dose-result">
      <div className="dose-result-main">
        <div>
          <span className="dose-result-label">每次给药总量</span>
          <strong data-testid="dose-value">{doseLabel}</strong>
        </div>
        <div className="dose-formula">
          {weight} kg × {rangeText} mg/kg
          {result.capped && <span className="dose-cap"> · 已按单次上限封顶</span>}
        </div>
      </div>
      {result.strength !== undefined && result.minUnits !== undefined && result.maxUnits !== undefined && (
        <div className="dose-units">
          <span>按 {formatMg(result.strength)} mg/单位估算</span>
          <strong>
            约 {formatMg(result.minUnits)}
            {isRange ? `–${formatMg(result.maxUnits)}` : ''} 片/粒/次
          </strong>
          <small>请按实际产品规格与可分割性取整，不应为凑整而超过推荐剂量。</small>
        </div>
      )}
      <dl className="dose-facts">
        <div>
          <dt>给药方案</dt>
          <dd>
            {option.doseText}
            {option.notes ? <span className="dose-note">{option.notes}</span> : null}
          </dd>
        </div>
        <div>
          <dt>疗程 / 频次</dt>
          <dd>{option.duration}</dd>
        </div>
        <div>
          <dt>适用物种</dt>
          <dd>
            <HostBadges hosts={option.species} compact />
          </dd>
        </div>
        <div>
          <dt>证据属性</dt>
          <dd>
            <span className={`evidence-pill evidence-${option.evidence ?? 'guideline'}`}>{EVIDENCE_LABEL[option.evidence ?? 'guideline']}</span>
          </dd>
        </div>
      </dl>
      <p className="dose-disclaimer">
        <ShieldAlert size={15} aria-hidden />
        本结果仅为线性数学换算。实际处方须核对诊断、体重、物种、肝肾功能、妊娠/哺乳状态、产品规格与最新说明书。
      </p>
    </div>
  )
}

interface DoseCalculatorProps {
  options: CalculatorOption[]
  initialHost?: Host
  initialOptionId?: string
}

export function DoseCalculator({ options, initialHost = 'dog', initialOptionId }: DoseCalculatorProps) {
  const [host, setHost] = useState<Host>(initialHost)
  const [optionId, setOptionId] = useState<string>(() => {
    const preferred = options.find((o) => o.id === initialOptionId && o.species.includes(initialHost))
    return preferred?.id ?? options.find((o) => o.species.includes(initialHost))?.id ?? ''
  })
  const [weightText, setWeightText] = useState('')
  const [strengthText, setStrengthText] = useState('')

  const hostOptions = useMemo(() => options.filter((o) => o.species.includes(host)), [options, host])
  const selected = hostOptions.find((o) => o.id === optionId) ?? hostOptions[0]
  const weight = weightText.trim() === '' ? null : Number(weightText)
  const weightValid = weight === null || (Number.isFinite(weight) && weight > 0 && weight <= 200)
  const strength = strengthText.trim() === '' ? undefined : Number(strengthText)
  const strengthValid = strength === undefined || (Number.isFinite(strength) && strength > 0)

  useEffect(() => {
    if (!hostOptions.some((o) => o.id === optionId)) setOptionId(hostOptions[0]?.id ?? '')
  }, [hostOptions, optionId])

  return (
    <div className="dose-calculator">
      <div className="dose-calculator-grid">
        <div className="field">
          <label htmlFor="dose-host">物种</label>
          <div className="segmented" role="group" aria-label="选择物种">
            {(['dog', 'cat'] as Host[]).map((h) => (
              <button
                key={h}
                type="button"
                className={`segment ${host === h ? 'segment-active' : ''}`}
                aria-pressed={host === h}
                onClick={() => setHost(h)}
              >
                <PawPrint size={16} aria-hidden /> {h === 'dog' ? '犬' : '猫'}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <label htmlFor="dose-weight">
            实际体重 <span className="field-hint">kg</span>
          </label>
          <div className="input-with-unit">
            <input
              id="dose-weight"
              data-testid="dose-weight"
              type="number"
              inputMode="decimal"
              min={0.1}
              step={0.1}
              placeholder="例如 12.5"
              value={weightText}
              onChange={(event) => setWeightText(event.target.value)}
            />
            <span>kg</span>
          </div>
          {!weightValid && <p className="field-error">请输入 0–200 之间的有效体重。</p>}
        </div>
        <div className="field">
          <label htmlFor="dose-option">给药方案</label>
          <select
            id="dose-option"
            data-testid="dose-option"
            value={selected?.id ?? ''}
            onChange={(event) => setOptionId(event.target.value)}
          >
            {hostOptions.map((o) => (
              <option key={o.id} value={o.id}>
                {o.drug} · {o.doseText} · {o.duration}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="dose-strength">
            产品规格 <span className="field-hint">可选 · mg/片或粒</span>
          </label>
          <div className="input-with-unit">
            <input
              id="dose-strength"
              type="number"
              inputMode="decimal"
              min={0.01}
              step={0.01}
              placeholder="例如 100"
              value={strengthText}
              onChange={(event) => setStrengthText(event.target.value)}
            />
            <span>mg</span>
          </div>
          {!strengthValid && <p className="field-error">请输入大于 0 的规格数值。</p>}
        </div>
      </div>

      {selected ? (
        <>
          {selected.indications && selected.indications.length > 0 && (
            <div className="dose-indications">
              <span>方案关联虫种</span>
              {selected.indications.slice(0, 5).map((name) => (
                <em key={name}>{name}</em>
              ))}
              {selected.indications.length > 5 && <span>等 {selected.indications.length} 种</span>}
            </div>
          )}
          <DoseResultBlock option={selected} weight={weightValid ? weight : null} strength={strengthValid ? strength : undefined} />
        </>
      ) : (
        <div className="dose-placeholder">当前物种暂无可换算的结构化剂量方案。</div>
      )}
    </div>
  )
}

interface DoseModalProps {
  open: boolean
  onClose: () => void
  option: DrugOption | null
  preferredSpecies?: Host | 'all'
}

export function DoseModal({ open, onClose, option, preferredSpecies = 'all' }: DoseModalProps) {
  const [species, setSpecies] = useState<Host>('dog')
  const [weightText, setWeightText] = useState('')
  const [strengthText, setStrengthText] = useState('')

  useEffect(() => {
    if (!open || !option) return
    const preferred = preferredSpecies !== 'all' && option.species.includes(preferredSpecies) ? preferredSpecies : option.species[0]
    setSpecies(preferred ?? 'dog')
    setWeightText('')
    setStrengthText('')
  }, [open, option, preferredSpecies])

  if (!option) return null
  const weight = weightText.trim() === '' ? null : Number(weightText)
  const valid = weight === null || (Number.isFinite(weight) && weight > 0 && weight <= 200)
  const strength = strengthText.trim() === '' ? undefined : Number(strengthText)
  const strengthValid = strength === undefined || (Number.isFinite(strength) && strength > 0)
  const displayOption = { ...option, species: [species] }

  return (
    <div className="dose-modal-inner">
      <div className="dose-modal-title">
        <div className="icon-tile">
          <Calculator size={20} aria-hidden />
        </div>
        <div>
          <strong>{option.drug}</strong>
          <span>{option.drugEn}</span>
        </div>
      </div>
      {option.species.length > 1 && (
        <div className="segmented" role="group" aria-label="选择物种">
          {option.species.map((h) => (
            <button key={h} type="button" className={`segment ${species === h ? 'segment-active' : ''}`} onClick={() => setSpecies(h)} aria-pressed={species === h}>
              <PawPrint size={15} aria-hidden /> {h === 'dog' ? '犬' : '猫'}
            </button>
          ))}
        </div>
      )}
      <div className="dose-calculator-grid modal-grid">
        <div className="field">
          <label htmlFor="modal-weight">实际体重（kg）</label>
          <input
            id="modal-weight"
            data-testid="modal-weight"
            type="number"
            inputMode="decimal"
            min={0.1}
            step={0.1}
            placeholder="例如 5.2"
            value={weightText}
            autoFocus
            onChange={(event) => setWeightText(event.target.value)}
          />
          {!valid && <p className="field-error">请输入 0–200 之间的有效体重。</p>}
        </div>
        <div className="field">
          <label htmlFor="modal-strength">产品规格（可选，mg/片）</label>
          <input
            id="modal-strength"
            type="number"
            inputMode="decimal"
            min={0.01}
            step={0.01}
            placeholder="例如 50"
            value={strengthText}
            onChange={(event) => setStrengthText(event.target.value)}
          />
        </div>
      </div>
      <DoseResultBlock option={displayOption} weight={valid ? weight : null} strength={strengthValid ? strength : undefined} />
      <div className="modal-actions">
        <button type="button" className="btn btn-green" onClick={onClose}>
          完成
        </button>
      </div>
    </div>
  )
}

export function EvidencePill({ evidence }: { evidence?: DrugOption['evidence'] }) {
  return (
    <span className={`evidence-pill evidence-${evidence ?? 'guideline'}`}>
      <Info size={12} aria-hidden /> {EVIDENCE_LABEL[evidence ?? 'guideline']}
    </span>
  )
}
