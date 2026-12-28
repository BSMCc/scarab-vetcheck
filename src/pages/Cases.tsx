import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AlertTriangle,
  CalendarDays,
  Cat,
  CheckCircle2,
  ClipboardList,
  ClipboardPlus,
  Download,
  Dog,
  PawPrint,
  Pencil,
  Plus,
  Printer,
  Search,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react'
import { Logo } from '../components/Brand'
import { Modal } from '../components/Modal'
import { CATEGORY_META, HOST_META, getParasite, PARASITES, RISK_META } from '../data/parasites'
import { DATA_VERSION, DISCLAIMER_SHORT } from '../data/sources'
import type { Host } from '../data/types'
import { computeDose, formatMg } from '../lib/dose'
import {
  CASE_STATUS_META,
  SPECIES_LABEL,
  formatDateTime,
  loadCases,
  newCaseId,
  persistCases,
  takePendingPrefill,
} from '../lib/storage'
import type { CaseRecord, CaseStatus, PatientSpecies } from '../lib/storage'

const SAMPLE_TYPES = ['粪便样本', '血液样本', '皮肤刮片', '耳道/体表拭子', '尿液/其他体液', '其他样本']
const SAMPLE_METHODS = ['粪便漂浮法', '粪便沉淀法', '直接涂片法', '皮肤刮片镜检', '耳道拭子镜检', '血液涂片', '体表视诊/梳检', '粪抗原检测', 'PCR / 分子检测', '其他方法']

interface CaseFormState {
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

function emptyForm(prefill?: { parasiteId?: string }): CaseFormState {
  const p = getParasite(prefill?.parasiteId)
  return {
    patientName: '',
    caseNo: '',
    species: p && p.hosts.length === 1 ? p.hosts[0] : 'dog',
    breed: '',
    age: '',
    weight: '',
    sampleType: '粪便样本',
    method: '粪便漂浮法',
    parasiteIds: p ? [p.id] : [],
    status: 'pending',
    notes: '',
    doctor: '',
  }
}

const STATUS_TABS: Array<{ value: CaseStatus | 'all'; label: string }> = [
  { value: 'all', label: '全部记录' },
  { value: 'pending', label: '待复核' },
  { value: 'confirmed', label: '已确认' },
  { value: 'excluded', label: '已排除' },
]

function parseWeight(value: string): number | null {
  const n = Number(value)
  return value.trim() !== '' && Number.isFinite(n) && n > 0 ? n : null
}

export default function Cases() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [records, setRecords] = useState<CaseRecord[]>(() => loadCases().sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
  const [statusFilter, setStatusFilter] = useState<CaseStatus | 'all'>('all')
  const [query, setQuery] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<CaseFormState>(() => emptyForm())
  const [formError, setFormError] = useState('')
  const [parasiteQuery, setParasiteQuery] = useState('')
  const [reportCase, setReportCase] = useState<CaseRecord | null>(null)
  const handledQueryRef = useRef(false)

  const openNew = (prefill?: { parasiteId?: string }) => {
    const pending = takePendingPrefill()
    const base = emptyForm({ parasiteId: prefill?.parasiteId ?? pending?.parasiteId })
    if (pending) {
      const baseParasite = getParasite(pending.parasiteId)
      setForm({
        ...base,
        species: baseParasite && baseParasite.hosts.length === 1 ? baseParasite.hosts[0] : base.species,
        sampleType: pending.sampleType ?? base.sampleType,
        method: pending.method ?? base.method,
        notes: pending.notes ?? base.notes,
      })
    } else {
      setForm(base)
    }
    setEditingId(null)
    setFormError('')
    setParasiteQuery('')
    setFormOpen(true)
  }

  const openEdit = (record: CaseRecord) => {
    setForm({
      patientName: record.patientName,
      caseNo: record.caseNo,
      species: record.species,
      breed: record.breed,
      age: record.age,
      weight: record.weight,
      sampleType: record.sampleType,
      method: record.method,
      parasiteIds: record.parasiteIds,
      status: record.status,
      notes: record.notes,
      doctor: record.doctor,
    })
    setEditingId(record.id)
    setFormError('')
    setParasiteQuery('')
    setFormOpen(true)
  }

  useEffect(() => {
    if (handledQueryRef.current) return
    if (searchParams.get('new') === '1') {
      handledQueryRef.current = true
      const parasiteId = searchParams.get('parasite') ?? undefined
      const pending = takePendingPrefill()
      const base = emptyForm({ parasiteId: parasiteId ?? pending?.parasiteId })
      if (pending && !parasiteId) {
        setForm({
          ...base,
          sampleType: pending.sampleType ?? base.sampleType,
          method: pending.method ?? base.method,
          notes: pending.notes ?? base.notes,
        })
      } else {
        setForm(base)
      }
      setEditingId(null)
      setFormError('')
      setFormOpen(true)
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const persist = (next: CaseRecord[]): boolean => {
    const ok = persistCases(next)
    if (ok) {
      setRecords(next)
    } else {
      setFormError('保存失败：浏览器本地存储不可用或空间不足。请检查隐私模式设置或清理空间。')
    }
    return ok
  }

  const updateField = <K extends keyof CaseFormState>(key: K, value: CaseFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const toggleParasite = (id: string) => {
    setForm((prev) => ({
      ...prev,
      parasiteIds: prev.parasiteIds.includes(id) ? prev.parasiteIds.filter((x) => x !== id) : [...prev.parasiteIds, id],
    }))
  }

  const saveForm = (event: FormEvent) => {
    event.preventDefault()
    setFormError('')
    if (!form.patientName.trim()) {
      setFormError('请填写宠物名字或病例标识（至少 1 项）。')
      return
    }
    if (form.weight.trim() !== '' && parseWeight(form.weight) === null) {
      setFormError('体重请输入大于 0 的数字（单位 kg），或留空。')
      return
    }
    const now = new Date().toISOString()
    const existing = editingId ? records.find((r) => r.id === editingId) : undefined
    const record: CaseRecord = {
      id: existing?.id ?? newCaseId(),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      patientName: form.patientName.trim(),
      caseNo: form.caseNo.trim(),
      species: form.species,
      breed: form.breed.trim(),
      age: form.age.trim(),
      weight: form.weight.trim(),
      sampleType: form.sampleType,
      method: form.method,
      parasiteIds: form.parasiteIds,
      status: form.status,
      notes: form.notes.trim(),
      doctor: form.doctor.trim(),
    }
    const next = existing ? records.map((r) => (r.id === record.id ? record : r)) : [record, ...records]
    if (persist(next)) {
      setFormOpen(false)
      setEditingId(null)
    }
  }

  const deleteRecord = (record: CaseRecord) => {
    const confirmed = window.confirm(`确认删除「${record.patientName}」的检验辅助记录？此操作不可恢复。`)
    if (!confirmed) return
    persist(records.filter((r) => r.id !== record.id))
  }

  const exportJson = () => {
    if (records.length === 0) return
    const blob = new Blob([JSON.stringify({ app: '圣甲虫宠检', version: DATA_VERSION, exportedAt: new Date().toISOString(), records }, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `圣甲虫宠检-检验记录-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const parasiteName = (id: string) => getParasite(id)?.name ?? id

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return records.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false
      if (!q) return true
      const haystack = [r.patientName, r.caseNo, r.breed, r.doctor, r.notes, ...r.parasiteIds.map(parasiteName)]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [records, statusFilter, query])

  const counts = useMemo(() => {
    const base: Record<CaseStatus | 'all', number> = { all: records.length, pending: 0, confirmed: 0, excluded: 0 }
    for (const r of records) base[r.status] += 1
    return base
  }, [records])

  const filteredParasites = useMemo(() => {
    const q = parasiteQuery.trim().toLowerCase()
    if (!q) return PARASITES
    return PARASITES.filter((p) => `${p.name} ${p.latin} ${p.aliases.join(' ')} ${CATEGORY_META[p.category].label}`.toLowerCase().includes(q))
  }, [parasiteQuery])

  const monthCount = useMemo(() => {
    const now = new Date()
    return records.filter((r) => {
      const d = new Date(r.createdAt)
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
    }).length
  }, [records])

  return (
    <div className="page cases-page">
      <header className="page-head">
        <div>
          <span className="eyebrow">CASE NOTES & REPORTS</span>
          <h1>检验记录，留在院内。</h1>
          <p>
            记录患宠信息、样本方法、候选虫种和处置备注；可随时编辑并打印为辅助记录单。记录保存在当前浏览器本地，不会上传到服务器。
          </p>
        </div>
        <div className="button-row">
          {records.length > 0 && (
            <button type="button" className="btn btn-secondary" onClick={exportJson}>
              <Download size={16} aria-hidden /> 导出 JSON
            </button>
          )}
          <button type="button" className="btn btn-green" onClick={() => openNew()} data-testid="new-case-btn">
            <Plus size={18} aria-hidden /> 新建检验记录
          </button>
        </div>
      </header>

      <div className="case-stats">
        <div className="case-stat">
          <span>累计记录</span>
          <strong>{counts.all}</strong>
        </div>
        <div className="case-stat">
          <span>待复核</span>
          <strong>{counts.pending}</strong>
        </div>
        <div className="case-stat">
          <span>已确认</span>
          <strong>{counts.confirmed}</strong>
        </div>
        <div className="case-stat">
          <span>本月新增</span>
          <strong>{monthCount}</strong>
        </div>
      </div>

      <div className="cases-toolbar">
        <div className="case-tabs" role="tablist" aria-label="按状态筛选">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.value}
              className={`case-tab ${statusFilter === tab.value ? 'case-tab-active' : ''}`}
              onClick={() => setStatusFilter(tab.value)}
            >
              {tab.label}
              <em>{counts[tab.value]}</em>
            </button>
          ))}
        </div>
        <div className="cases-search">
          <Search size={17} aria-hidden />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索宠物名、病历号、虫种或医生" aria-label="搜索检验记录" />
          {query && (
            <button type="button" className="clear-input" onClick={() => setQuery('')} aria-label="清空记录搜索">
              <X size={16} aria-hidden />
            </button>
          )}
        </div>
      </div>

      {records.length === 0 ? (
        <div className="empty-state-card case-empty">
          <div className="empty-icon">
            <ClipboardList size={30} aria-hidden />
          </div>
          <h2>还没有检验记录</h2>
          <p>你可以从图鉴或图片初筛带入虫种，也可以直接新建一条空白记录。记录只保存在本机浏览器。</p>
          <div className="button-row">
            <button type="button" className="btn btn-green" onClick={() => openNew()}>
              <ClipboardPlus size={17} aria-hidden /> 新建第一条记录
            </button>
            <Link to="/atlas" className="btn btn-secondary">
              去图鉴选择虫种
            </Link>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state-card case-empty">
          <div className="empty-icon">
            <Search size={26} aria-hidden />
          </div>
          <h2>当前筛选条件下没有记录</h2>
          <p>尝试切换到“全部记录”，或清空搜索关键词。</p>
          <button
            type="button"
            className="btn btn-green"
            onClick={() => {
              setStatusFilter('all')
              setQuery('')
            }}
          >
            清空筛选
          </button>
        </div>
      ) : (
        <div className="case-list" data-testid="case-list">
          {filtered.map((record) => {
            const status = CASE_STATUS_META[record.status]
            const SpeciesIcon = record.species === 'dog' ? Dog : record.species === 'cat' ? Cat : PawPrint
            return (
              <article key={record.id} className="case-card" data-testid="case-card">
                <div className="case-main">
                  <span className={`case-avatar case-avatar-${record.species}`}>
                    <SpeciesIcon size={24} aria-hidden />
                  </span>
                  <div className="case-content">
                    <div className="case-title-row">
                      <h2>{record.patientName}</h2>
                      <span className="case-status" style={{ color: status.color, background: status.bg }}>
                        {status.label}
                      </span>
                      {record.caseNo && <span className="case-no">#{record.caseNo}</span>}
                    </div>
                    <p className="case-meta">
                      {SPECIES_LABEL[record.species]}
                      {record.breed && ` · ${record.breed}`}
                      {record.age && ` · ${record.age}`}
                      {record.weight && ` · ${record.weight} kg`}
                      {record.doctor && ` · 医生 ${record.doctor}`}
                    </p>
                    <div className="case-sample-row">
                      <span>{record.sampleType}</span>
                      <span>{record.method}</span>
                    </div>
                    <div className="case-parasite-chips">
                      {record.parasiteIds.length > 0 ? (
                        record.parasiteIds.map((id) => {
                          const p = getParasite(id)
                          return p ? (
                            <Link key={id} to={`/atlas/${id}`} className="case-parasite-chip">
                              {p.name}
                            </Link>
                          ) : (
                            <span key={id} className="case-parasite-chip">
                              {id}
                            </span>
                          )
                        })
                      ) : (
                        <span className="case-no-parasite">尚未指定虫种 · 待镜检补充</span>
                      )}
                    </div>
                    {record.notes && <p className="case-notes">{record.notes}</p>}
                  </div>
                </div>
                <div className="case-side">
                  <span className="case-date">
                    <CalendarDays size={14} aria-hidden /> {formatDateTime(record.createdAt)}
                  </span>
                  <div className="case-actions">
                    <button type="button" className="btn btn-green btn-sm" onClick={() => setReportCase(record)}>
                      <Printer size={15} aria-hidden /> 报告
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(record)}>
                      <Pencil size={15} aria-hidden /> 编辑
                    </button>
                    <button type="button" className="icon-btn icon-btn-danger" onClick={() => deleteRecord(record)} aria-label={`删除 ${record.patientName} 的记录`}>
                      <Trash2 size={16} aria-hidden />
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <p className="page-disclaimer">
        <ShieldAlert size={15} aria-hidden /> 检验记录保存在本机浏览器 localStorage 中；清理浏览器数据、使用隐私模式或更换设备/浏览器后记录不会保留。本工具不是正式病历系统，重要资料请另行备份。
      </p>

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? '编辑检验记录' : '新建检验记录'}
        subtitle="带 * 为必填；记录保存在当前浏览器本地"
        size="lg"
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setFormOpen(false)}>
              取消
            </button>
            <button type="submit" form="case-form" className="btn btn-green" data-testid="save-case-btn">
              <CheckCircle2 size={17} aria-hidden /> {editingId ? '保存修改' : '保存记录'}
            </button>
          </>
        }
      >
        <form id="case-form" className="case-form" onSubmit={saveForm}>
          {formError && (
            <div className="form-alert" role="alert">
              <AlertTriangle size={17} aria-hidden /> {formError}
            </div>
          )}

          <div className="form-section-title">患宠信息</div>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="case-name">宠物名字 / 病例标识 *</label>
              <input id="case-name" value={form.patientName} onChange={(e) => updateField('patientName', e.target.value)} placeholder="例如 豆豆 / 病例 A-023" autoFocus required />
            </div>
            <div className="field">
              <label htmlFor="case-no">病历号 / 样本编号</label>
              <input id="case-no" value={form.caseNo} onChange={(e) => updateField('caseNo', e.target.value)} placeholder="可选，例如 2026-0128" />
            </div>
            <div className="field">
              <label htmlFor="case-species">物种</label>
              <select id="case-species" value={form.species} onChange={(e) => updateField('species', e.target.value as PatientSpecies)}>
                <option value="dog">犬</option>
                <option value="cat">猫</option>
                <option value="other">其他</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="case-breed">品种</label>
              <input id="case-breed" value={form.breed} onChange={(e) => updateField('breed', e.target.value)} placeholder="例如 柯基 / 英短" />
            </div>
            <div className="field">
              <label htmlFor="case-age">年龄</label>
              <input id="case-age" value={form.age} onChange={(e) => updateField('age', e.target.value)} placeholder="例如 2 岁 / 5 月龄" />
            </div>
            <div className="field">
              <label htmlFor="case-weight">体重（kg）</label>
              <input id="case-weight" inputMode="decimal" value={form.weight} onChange={(e) => updateField('weight', e.target.value)} placeholder="例如 8.5" />
            </div>
            <div className="field">
              <label htmlFor="case-doctor">初诊 / 检验医生</label>
              <input id="case-doctor" value={form.doctor} onChange={(e) => updateField('doctor', e.target.value)} placeholder="可选" />
            </div>
            <div className="field">
              <label htmlFor="case-status">复核状态</label>
              <div className="segmented segmented-left segmented-wrap" role="group" aria-label="复核状态">
                {(Object.keys(CASE_STATUS_META) as CaseStatus[]).map((status) => (
                  <button key={status} type="button" className={`segment ${form.status === status ? 'segment-active' : ''}`} onClick={() => updateField('status', status)} aria-pressed={form.status === status}>
                    {CASE_STATUS_META[status].label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="form-section-title">样本与检验</div>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="case-sample">样本类型</label>
              <select id="case-sample" value={form.sampleType} onChange={(e) => updateField('sampleType', e.target.value)}>
                {SAMPLE_TYPES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="case-method">检验方法</label>
              <select id="case-method" value={form.method} onChange={(e) => updateField('method', e.target.value)}>
                {SAMPLE_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-section-title">
            虫种线索 <span>可多选；保存后仍可在报告中修改状态</span>
          </div>
          <div className="parasite-picker">
            <div className="selected-parasites">
              {form.parasiteIds.length > 0 ? (
                form.parasiteIds.map((id) => {
                  const p = getParasite(id)
                  return (
                    <span key={id} className="selected-parasite-chip">
                      {p?.name ?? id}
                      <button type="button" onClick={() => toggleParasite(id)} aria-label={`移除 ${p?.name ?? id}`}>
                        <X size={13} aria-hidden />
                      </button>
                    </span>
                  )
                })
              ) : (
                <span className="no-selection">尚未选择虫种</span>
              )}
            </div>
            <div className="parasite-picker-search">
              <Search size={16} aria-hidden />
              <input type="search" value={parasiteQuery} onChange={(e) => setParasiteQuery(e.target.value)} placeholder="搜索虫种或别名，例如 蛔虫、心丝虫" aria-label="在知识库中搜索虫种" />
            </div>
            <div className="parasite-picker-list" role="group" aria-label="选择虫种">
              {filteredParasites.length > 0 ? (
                filteredParasites.map((p) => {
                  const active = form.parasiteIds.includes(p.id)
                  return (
                    <button key={p.id} type="button" className={`parasite-option ${active ? 'parasite-option-active' : ''}`} onClick={() => toggleParasite(p.id)} aria-pressed={active}>
                      <span>{p.name}</span>
                      <small>{CATEGORY_META[p.category].label}</small>
                      {active && <CheckCircle2 size={15} aria-hidden />}
                    </button>
                  )
                })
              ) : (
                <p className="no-options">未找到匹配虫种，请尝试更短的搜索词。</p>
              )}
            </div>
          </div>

          <div className="field">
            <label htmlFor="case-notes">镜检备注 / 处置意见</label>
            <textarea id="case-notes" rows={4} value={form.notes} onChange={(e) => updateField('notes', e.target.value)} placeholder="记录虫卵形态、测量值、虫荷、临床症状、建议复检时间等。请勿填写主人身份证号等敏感个人信息。" />
          </div>
        </form>
      </Modal>

      <ReportModal record={reportCase} onClose={() => setReportCase(null)} />
    </div>
  )
}

function ReportModal({ record, onClose }: { record: CaseRecord | null; onClose: () => void }) {
  if (!record) return null
  const parasites = record.parasiteIds.map((id) => getParasite(id)).filter((p): p is NonNullable<typeof p> => Boolean(p))
  const primary = parasites[0]
  const weight = parseWeight(record.weight)
  const status = CASE_STATUS_META[record.status]
  const printedAt = new Date().toLocaleString('zh-CN', { hour12: false })
  const hasWeightDoseColumn = weight !== null && primary?.treatment.first.some((d) => d.dosing && d.species.includes(record.species as Host))

  return (
    <Modal
      open={Boolean(record)}
      onClose={onClose}
      title="检验辅助记录单"
      subtitle="可打印，或在打印对话框中选择“另存为 PDF”"
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            关闭
          </button>
          <button type="button" className="btn btn-green" onClick={() => window.print()} data-testid="print-report-btn">
            <Printer size={17} aria-hidden /> 打印 / 导出 PDF
          </button>
        </>
      }
    >
      <div className="print-sheet" data-testid="print-sheet">
        <div className="print-head">
          <div className="print-brand">
            <Logo size={46} tile />
            <div>
              <h1>寄生虫检验辅助记录单</h1>
              <p>圣甲虫宠检 · 宠物医院检验科辅助记录</p>
            </div>
          </div>
          <div className="print-head-right">
            <span className="print-not-formal">辅助记录 · 非正式病历</span>
            <small>生成时间：{printedAt}</small>
          </div>
        </div>

        <div className="print-info-grid">
          <div>
            <span>宠物名字 / 病例标识</span>
            <strong>{record.patientName}</strong>
          </div>
          <div>
            <span>病历号 / 样本编号</span>
            <strong>{record.caseNo || '—'}</strong>
          </div>
          <div>
            <span>物种 / 品种</span>
            <strong>
              {SPECIES_LABEL[record.species]}
              {record.breed ? ` · ${record.breed}` : ''}
            </strong>
          </div>
          <div>
            <span>年龄 / 体重</span>
            <strong>
              {record.age || '—'}
              {record.weight ? ` · ${record.weight} kg` : ''}
            </strong>
          </div>
          <div>
            <span>样本类型</span>
            <strong>{record.sampleType}</strong>
          </div>
          <div>
            <span>检验方法</span>
            <strong>{record.method}</strong>
          </div>
          <div>
            <span>初诊 / 检验医生</span>
            <strong>{record.doctor || '—'}</strong>
          </div>
          <div>
            <span>记录日期</span>
            <strong>{formatDateTime(record.createdAt)}</strong>
          </div>
        </div>

        <section className="print-section">
          <h2>
            <span>一</span> 检验所见与虫种线索
            <em style={{ color: status.color, background: status.bg }}>{status.label}</em>
          </h2>
          {parasites.length > 0 ? (
            <table className="print-table">
              <thead>
                <tr>
                  <th>虫种</th>
                  <th>拉丁名</th>
                  <th>分类</th>
                  <th>宿主</th>
                  <th>人兽共患</th>
                  <th>防控等级</th>
                </tr>
              </thead>
              <tbody>
                {parasites.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td className="print-latin">{p.latin}</td>
                    <td>{CATEGORY_META[p.category].label}</td>
                    <td>{p.hosts.map((h) => HOST_META[h as Host].label).join(' / ')}</td>
                    <td>{p.zoonotic ? '是' : '否'}</td>
                    <td>{RISK_META[p.risk].label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="print-empty">尚未指定虫种，待镜检、染色或分子检测后补充。</p>
          )}
          {record.notes && (
            <div className="print-notes">
              <span>镜检备注 / 处置意见</span>
              <p>{record.notes}</p>
            </div>
          )}
        </section>

        {primary && (
          <section className="print-section">
            <h2>
              <span>二</span> 诊疗参考（{primary.name}）
            </h2>
            <ul className="print-keypoints">
              {primary.keyPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <table className="print-table print-table-drugs">
              <thead>
                <tr>
                  <th>一线药物 / 方案</th>
                  <th>剂量与用法</th>
                  <th>疗程</th>
                  {hasWeightDoseColumn && <th>按 {record.weight} kg 换算</th>}
                </tr>
              </thead>
              <tbody>
                {primary.treatment.first.length > 0 ? (
                  primary.treatment.first.map((option) => {
                    const result = weight !== null && option.dosing && option.species.includes(record.species as Host) ? computeDose(option, weight) : null
                    return (
                      <tr key={`${option.id}-${option.drug}`}>
                        <td>
                          <strong>{option.drug}</strong>
                        </td>
                        <td>{option.doseText}</td>
                        <td>{option.duration}</td>
                        {hasWeightDoseColumn && (
                          <td>{result ? `约 ${formatMg(result.minTotalMg)}${Math.abs(result.maxTotalMg - result.minTotalMg) > 0.001 ? `–${formatMg(result.maxTotalMg)}` : ''} mg / 次` : '—'}</td>
                        )}
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={hasWeightDoseColumn ? 4 : 3}>以支持治疗与卫生管理为主，详见应用内条目。</td>
                  </tr>
                )}
              </tbody>
            </table>
            {primary.treatment.first.some((d) => d.dosing) && (
              <p className="print-small">换算列为按记录体重进行的线性数学换算，需按产品规格取整并由执业兽医核对；超说明书用药请确认当地法规与知情同意。</p>
            )}
            {parasites.length > 1 && (
              <p className="print-small">同时记录了其他虫种：{parasites.slice(1).map((p) => p.name).join('、')}。完整鉴别与用药建议请查看应用内对应虫种条目。</p>
            )}
          </section>
        )}

        <section className="print-section print-section-public">
          <h2>
            <span>三</span> 复核、预防与公共卫生提示
          </h2>
          {primary ? (
            <>
              <p>
                <strong>预防要点：</strong>
                {primary.prevention.slice(0, 3).join('；')}。
              </p>
              <p>
                <strong>复检建议：</strong>
                {primary.followUp.slice(0, 2).join('；')}。
              </p>
              {primary.zoonotic && (primary.publicHealth || primary.zoonosisNote) && (
                <p>
                  <strong>人兽共患提示：</strong>
                  {primary.publicHealth ?? primary.zoonosisNote}
                </p>
              )}
            </>
          ) : (
            <p>本记录尚未指定虫种；请完成镜检或专项检测后，由执业兽医补充复核意见和处置建议。</p>
          )}
        </section>

        <div className="print-signatures">
          <div>
            <span>检验者签名</span>
            <i />
          </div>
          <div>
            <span>审核 / 执业兽医签名</span>
            <i />
          </div>
          <div>
            <span>日期</span>
            <i />
          </div>
        </div>

        <div className="print-foot">
          <p>
            <ShieldAlert size={13} aria-hidden /> {DISCLAIMER_SHORT}
          </p>
          <p>
            本记录由“圣甲虫宠检”检验辅助工具生成（数据版本 {DATA_VERSION}）。记录与换算仅作院内检验辅助参考，不构成正式病历、诊断证明或处方；临床最终决策由执业兽医负责。
          </p>
        </div>
      </div>
    </Modal>
  )
}
