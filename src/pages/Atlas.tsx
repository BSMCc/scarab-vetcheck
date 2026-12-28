import { useEffect, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, Dog, Cat, PawPrint, RotateCcw, Search, ShieldAlert, X } from 'lucide-react'
import { ParasiteCard } from '../components/ParasiteCard'
import { CATEGORY_META, CATEGORY_ORDER, PARASITES, SYMPTOM_CLUES, ZOONOTIC_COUNT } from '../data/parasites'
import type { Category, Host } from '../data/types'
import { searchParasites } from '../lib/search'

const HOSTS: Array<{ value: Host | 'all'; label: string }> = [
  { value: 'all', label: '全部宿主' },
  { value: 'dog', label: '犬' },
  { value: 'cat', label: '猫' },
]

function asHost(value: string | null): Host | 'all' {
  return value === 'dog' || value === 'cat' ? value : 'all'
}

function asCategory(value: string | null): Category | 'all' {
  return CATEGORY_ORDER.includes(value as Category) ? (value as Category) : 'all'
}

export default function Atlas() {
  const [searchParams, setSearchParams] = useSearchParams()
  const inputRef = useRef<HTMLInputElement>(null)
  const q = searchParams.get('q') ?? ''
  const host = asHost(searchParams.get('host'))
  const category = asCategory(searchParams.get('cat'))
  const zoonotic = searchParams.get('zoo') === '1'

  useEffect(() => {
    if (searchParams.get('focus') === 'search') {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 80)
      return () => window.clearTimeout(timer)
    }
    return undefined
  }, [searchParams])

  const updateParams = (updater: (params: URLSearchParams) => void, replace = false) => {
    const next = new URLSearchParams(searchParams)
    updater(next)
    if (next.get('focus') === 'search') next.delete('focus')
    setSearchParams(next, { replace })
  }

  const setQuery = (value: string) => {
    updateParams((p) => {
      if (value) p.set('q', value)
      else p.delete('q')
    }, true)
  }

  const setHost = (value: Host | 'all') => {
    updateParams((p) => {
      if (value === 'all') p.delete('host')
      else p.set('host', value)
    })
  }

  const setCategory = (value: Category | 'all') => {
    updateParams((p) => {
      if (value === 'all') p.delete('cat')
      else p.set('cat', value)
    })
  }

  const toggleZoonotic = () => {
    updateParams((p) => {
      if (p.get('zoo') === '1') p.delete('zoo')
      else p.set('zoo', '1')
    })
  }

  const resetAll = () => {
    const next = new URLSearchParams()
    setSearchParams(next, { replace: true })
    inputRef.current?.focus()
  }

  const results = useMemo(() => searchParasites({ query: q, host, category, zoonotic }), [q, host, category, zoonotic])
  const baseResults = useMemo(() => searchParasites({ query: q, host, category: 'all', zoonotic }), [q, host, zoonotic])
  const catCounts = useMemo(() => {
    const counts: Record<string, number> = { all: baseResults.length }
    for (const c of CATEGORY_ORDER) counts[c] = 0
    for (const p of baseResults) counts[p.category] += 1
    return counts
  }, [baseResults])

  const hasFilters = Boolean(q) || host !== 'all' || category !== 'all' || zoonotic
  const activeClue = SYMPTOM_CLUES.includes(q) ? q : ''

  return (
    <div className="page atlas-page">
      <header className="page-head atlas-head">
        <div>
          <span className="eyebrow">PARASITE ATLAS · {PARASITES.length} ENTRIES</span>
          <h1>检索与鉴别</h1>
          <p>按虫种、别名、拉丁名、症状或寄生部位检索。每一条都包含形态识别要点、诊断路径、规范用药与公共卫生提示。</p>
        </div>
        <div className="page-head-badge">
          <ShieldAlert size={17} aria-hidden />
          <span>
            人兽共患 <strong>{ZOONOTIC_COUNT}</strong> 种
          </span>
        </div>
      </header>

      <div className="atlas-search-card">
        <div className="atlas-search">
          <Search size={21} aria-hidden />
          <input
            ref={inputRef}
            type="search"
            value={q}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="输入虫种、别名、拉丁名（如 Toxocara）、症状（腹泻）或药物（芬苯达唑）…"
            aria-label="检索寄生虫图鉴"
            data-testid="atlas-search"
          />
          {q && (
            <button type="button" className="clear-input" onClick={() => setQuery('')} aria-label="清空搜索">
              <X size={18} aria-hidden />
            </button>
          )}
          <kbd>Ctrl K</kbd>
        </div>
        <div className="clue-row" aria-label="按症状线索快速检索">
          <span className="clue-label">临床线索</span>
          {SYMPTOM_CLUES.map((clue) => (
            <button
              key={clue}
              type="button"
              className={`clue-chip ${activeClue === clue ? 'clue-chip-active' : ''}`}
              onClick={() => setQuery(activeClue === clue ? '' : clue)}
            >
              {clue}
            </button>
          ))}
        </div>
      </div>

      <div className="atlas-layout">
        <aside className="filter-panel" aria-label="筛选条件">
          <div className="filter-group">
            <h2>宿主</h2>
            <div className="host-filter">
              {HOSTS.map((h) => (
                <button
                  key={h.value}
                  type="button"
                  className={`filter-chip ${host === h.value ? 'filter-chip-active' : ''}`}
                  onClick={() => setHost(h.value)}
                  aria-pressed={host === h.value}
                >
                  {h.value === 'dog' && <Dog size={15} aria-hidden />}
                  {h.value === 'cat' && <Cat size={15} aria-hidden />}
                  {h.value === 'all' && <PawPrint size={15} aria-hidden />}
                  {h.label}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h2>形态分类</h2>
            <div className="category-filter">
              <button type="button" className={`category-filter-row ${category === 'all' ? 'category-filter-active' : ''}`} onClick={() => setCategory('all')} aria-pressed={category === 'all'}>
                <span className="filter-dot filter-dot-all" />
                <span>全部</span>
                <em>{catCounts.all}</em>
              </button>
              {CATEGORY_ORDER.map((cat) => {
                const meta = CATEGORY_META[cat]
                return (
                  <button
                    key={cat}
                    type="button"
                    className={`category-filter-row ${category === cat ? 'category-filter-active' : ''}`}
                    onClick={() => setCategory(cat)}
                    aria-pressed={category === cat}
                  >
                    <span className="filter-dot" style={{ background: meta.accent }} />
                    <span>{meta.label}</span>
                    <em>{catCounts[cat] ?? 0}</em>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="filter-group">
            <h2>公共卫生</h2>
            <button type="button" className={`switch-row ${zoonotic ? 'switch-row-active' : ''}`} onClick={toggleZoonotic} role="switch" aria-checked={zoonotic}>
              <span className={`switch-track ${zoonotic ? 'switch-track-on' : ''}`}>
                <span className="switch-thumb" />
              </span>
              <span>
                <strong>仅看人兽共患</strong>
                <small>需额外关注院感与主人沟通</small>
              </span>
            </button>
          </div>

          <button type="button" className="reset-btn" onClick={resetAll} disabled={!hasFilters}>
            <RotateCcw size={15} aria-hidden /> 重置全部筛选
          </button>

          <div className="filter-note">
            <strong>检索提示</strong>
            <p>可以输入别名（肝吸虫）、拉丁名（Giardia）、症状（贫血）或药名（吡喹酮）。找不到时尝试更短的词。</p>
          </div>
        </aside>

        <section className="results-area" aria-live="polite">
          <div className="mobile-filter-bar">
            <div className="mobile-chip-scroll">
              {HOSTS.map((h) => (
                <button key={h.value} type="button" className={`filter-chip ${host === h.value ? 'filter-chip-active' : ''}`} onClick={() => setHost(h.value)} aria-pressed={host === h.value}>
                  {h.label}
                </button>
              ))}
            </div>
            <div className="mobile-chip-scroll">
              <button type="button" className={`filter-chip ${category === 'all' ? 'filter-chip-active' : ''}`} onClick={() => setCategory('all')}>
                全部
              </button>
              {CATEGORY_ORDER.map((cat) => (
                <button key={cat} type="button" className={`filter-chip ${category === cat ? 'filter-chip-active' : ''}`} onClick={() => setCategory(cat)}>
                  {CATEGORY_META[cat].label}
                </button>
              ))}
              <button type="button" className={`filter-chip filter-chip-zoo ${zoonotic ? 'filter-chip-active' : ''}`} onClick={toggleZoonotic} aria-pressed={zoonotic}>
                人兽共患
              </button>
            </div>
          </div>

          <div className="results-head">
            <div>
              <h2>{hasFilters ? '筛选结果' : '全部虫种'}</h2>
              <p>
                共 <strong>{results.length}</strong> 种
                {q && (
                  <>
                    ，匹配 <mark>“{q}”</mark>
                  </>
                )}
                {host !== 'all' && <> · 宿主：{host === 'dog' ? '犬' : '猫'}</>}
                {category !== 'all' && <> · 分类：{CATEGORY_META[category].label}</>}
                {zoonotic && <> · 仅人兽共患</>}
              </p>
            </div>
            {hasFilters && (
              <button type="button" className="clear-all-btn" onClick={resetAll}>
                <X size={14} aria-hidden /> 清除条件
              </button>
            )}
          </div>

          {results.length > 0 ? (
            <>
              <div className="card-grid atlas-grid" data-testid="atlas-results">
                {results.map((p) => (
                  <ParasiteCard key={p.id} parasite={p} />
                ))}
              </div>
              <p className="results-footnote">
                排序依据：匹配度与临床常见程度。所有条目均需结合镜检、病史与当地流行病学判断。
              </p>
            </>
          ) : (
            <div className="empty-state-card atlas-empty">
              <div className="empty-icon">
                <Search size={28} aria-hidden />
              </div>
              <h2>没有找到匹配的虫种</h2>
              <p>请尝试更短的关键词（如「蛔虫」「腹泻」「心丝虫」），或放宽宿主、分类与人群共患筛选。也可以直接输入拉丁名或别名。</p>
              {q && (
                <div className="empty-suggestion">
                  <Check size={15} aria-hidden /> 小提示：检索会同时匹配别名、形态特征、诊断方法与药物名称。
                </div>
              )}
              <button type="button" className="btn btn-green" onClick={resetAll}>
                <RotateCcw size={16} aria-hidden /> 清空筛选，查看全部
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
