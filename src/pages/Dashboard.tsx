import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Calculator,
  ChevronRight,
  ClipboardPlus,
  Clock3,
  FlaskConical,
  Microscope,
  ScanLine,
  Search,
  ShieldAlert,
  Sparkles,
  Stethoscope,
} from 'lucide-react'
import { HeroArt, ParasiteGlyph } from '../components/Brand'
import { ParasiteCard } from '../components/ParasiteCard'
import {
  CATEGORY_COUNTS,
  CATEGORY_META,
  CATEGORY_ORDER,
  DOG_COUNT,
  CAT_COUNT,
  getParasite,
  PARASITES,
  ZOONOTIC_COUNT,
} from '../data/parasites'
import { loadRecent } from '../lib/storage'

const FEATURED_IDS = ['toxocara-canis', 'ancylostoma-caninum', 'giardia-duodenalis', 'dirofilaria-immitis', 'ctenocephalides-felis', 'otodectes-cynotis']

const QUICK_ACTIONS = [
  {
    to: '/identify',
    icon: ScanLine,
    title: '图片形态初筛',
    desc: '上传镜检或体表图像，给出质量评估与候选虫种排序',
    tag: '本地运算',
    tone: 'green',
  },
  {
    to: '/atlas?q=腹泻',
    icon: Stethoscope,
    title: '按临床线索查虫',
    desc: '从腹泻、贫血、瘙痒等表现，反查需要鉴别的虫种',
    tag: '症状检索',
    tone: 'blue',
  },
  {
    to: '/treatment',
    icon: Calculator,
    title: '剂量换算',
    desc: '犬猫 mg/kg 换算为每次总量，附产品规格取整估算',
    tag: '处方辅助',
    tone: 'green',
  },
  {
    to: '/cases?new=1',
    icon: ClipboardPlus,
    title: '新建检验记录',
    desc: '记录样本、候选虫种与处置意见，生成打印报告',
    tag: '院内记录',
    tone: 'blue',
  },
]

export default function Dashboard() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const recent = useMemo(() => loadRecent().map((id) => getParasite(id)).filter((p): p is NonNullable<typeof p> => Boolean(p)), [])
  const featured = FEATURED_IDS.map((id) => getParasite(id)).filter((p): p is NonNullable<typeof p> => Boolean(p))

  const submitSearch = (event: FormEvent) => {
    event.preventDefault()
    const q = query.trim()
    navigate(q ? `/atlas?q=${encodeURIComponent(q)}` : '/atlas?focus=search')
  }

  return (
    <div className="page dashboard-page">
      <section className="hero">
        <div className="hero-copy">
          <span className="hero-eyebrow">
            <span className="pulse-dot" aria-hidden />
            宠物医院 · 寄生虫检验辅助
          </span>
          <h1>
            把镜下的线索，
            <br />
            <span>变成清晰的处置路径。</span>
          </h1>
          <p className="hero-desc">
            覆盖国内常见犬猫寄生虫，一站完成虫种检索、形态学图片初筛、用药核对与检验记录。为检验科与临床医生节省翻书时间，把注意力留给鉴别与沟通。
          </p>
          <form className="hero-search" onSubmit={submitSearch} role="search">
            <Search size={19} aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索虫种、别名或症状，如「腹泻」「心丝虫」"
              aria-label="搜索寄生虫、症状或药物"
              data-testid="hero-search"
            />
            <button type="submit" className="btn btn-green hero-search-btn">
              查询图鉴 <ArrowRight size={16} aria-hidden />
            </button>
          </form>
          <div className="quick-search-row">
            <span>试试：</span>
            {['腹泻', '皮肤瘙痒', '心丝虫', '人兽共患'].map((term) => (
              <Link key={term} to={`/atlas?q=${encodeURIComponent(term)}`} className="quick-term">
                {term}
              </Link>
            ))}
          </div>
          <div className="hero-actions">
            <Link to="/identify" className="btn btn-green">
              <ScanLine size={18} aria-hidden /> 开始图片辅助识别
            </Link>
            <Link to="/atlas" className="btn btn-on-dark">
              浏览寄生虫图鉴 <ChevronRight size={17} aria-hidden />
            </Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <HeroArt />
        </div>
      </section>

      <section className="stat-strip" aria-label="知识库概况">
        <div className="stat-item">
          <span className="stat-icon">
            <Microscope size={19} aria-hidden />
          </span>
          <div>
            <strong data-testid="stat-total">{PARASITES.length}</strong>
            <span>收录虫种 · 犬 {DOG_COUNT} / 猫 {CAT_COUNT}</span>
          </div>
        </div>
        <div className="stat-item">
          <span className="stat-icon stat-icon-warn">
            <ShieldAlert size={19} aria-hidden />
          </span>
          <div>
            <strong>{ZOONOTIC_COUNT}</strong>
            <span>人兽共患 · 含公共卫生提示</span>
          </div>
        </div>
        <div className="stat-item">
          <span className="stat-icon">
            <FlaskConical size={19} aria-hidden />
          </span>
          <div>
            <strong>{CATEGORY_ORDER.length}</strong>
            <span>形态分类 · 线虫 / 绦虫 / 吸虫 / 原虫 / 节肢动物</span>
          </div>
        </div>
        <div className="stat-item">
          <span className="stat-icon stat-icon-green">
            <Sparkles size={19} aria-hidden />
          </span>
          <div>
            <strong>本地</strong>
            <span>图像初筛 · 图片不上传到本应用服务器</span>
          </div>
        </div>
      </section>

      <section aria-labelledby="quick-actions-title">
        <div className="section-head">
          <div>
            <span className="eyebrow">QUICK ACTIONS</span>
            <h2 id="quick-actions-title">现在要做什么？</h2>
          </div>
          <span className="section-hint">常用入口，一步到达</span>
        </div>
        <div className="quick-actions-grid">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon
            return (
              <Link key={action.title} to={action.to} className="action-card">
                <div className={`action-icon action-icon-${action.tone}`}>
                  <Icon size={23} aria-hidden />
                </div>
                <div className="action-body">
                  <div className="action-title-row">
                    <h3>{action.title}</h3>
                    <span className="action-tag">{action.tag}</span>
                  </div>
                  <p>{action.desc}</p>
                </div>
                <ArrowRight className="action-arrow" size={18} aria-hidden />
              </Link>
            )
          })}
        </div>
      </section>

      <div className="dashboard-grid">
        <div className="dashboard-main">
          <section aria-labelledby="featured-title">
            <div className="section-head">
              <div>
                <span className="eyebrow">HIGH-YIELD ATLAS</span>
                <h2 id="featured-title">常见寄生虫速查</h2>
              </div>
              <Link to="/atlas" className="text-link">
                全部 {PARASITES.length} 种 <ArrowRight size={15} aria-hidden />
              </Link>
            </div>
            <div className="card-grid two">
              {featured.map((p) => (
                <ParasiteCard key={p.id} parasite={p} />
              ))}
            </div>
          </section>

          <section aria-labelledby="category-title" className="category-section">
            <div className="section-head">
              <div>
                <span className="eyebrow">BY CATEGORY</span>
                <h2 id="category-title">按类别浏览</h2>
              </div>
              <span className="section-hint">点击进入对应图鉴筛选</span>
            </div>
            <div className="category-strip">
              {CATEGORY_ORDER.map((cat) => {
                const meta = CATEGORY_META[cat]
                return (
                  <Link key={cat} to={`/atlas?cat=${cat}`} className="category-tile">
                    <ParasiteGlyph category={cat} size={48} />
                    <div>
                      <strong>
                        {meta.label} <em>{CATEGORY_COUNTS[cat] ?? 0}</em>
                      </strong>
                      <span>{meta.description}</span>
                    </div>
                    <ChevronRight size={17} aria-hidden />
                  </Link>
                )
              })}
            </div>
          </section>
        </div>

        <aside className="dashboard-rail" aria-label="检验路径与最近浏览">
          <section className="rail-card">
            <div className="rail-card-head">
              <div>
                <span className="eyebrow">WORKFLOW</span>
                <h1 className="rail-title">一张样本的检验路径</h1>
              </div>
              <FlaskConical size={21} aria-hidden />
            </div>
            <ol className="workflow-list">
              <li>
                <span className="workflow-num">01</span>
                <div>
                  <strong>采样与制片</strong>
                  <p>按部位选择漂浮、沉淀、刮片或拭子；记录采样方法与时间。</p>
                </div>
              </li>
              <li>
                <span className="workflow-num">02</span>
                <div>
                  <strong>镜检与测量</strong>
                  <p>先低倍扫视野，再高倍核实壳壁、卵塞、胚膜等结构，并用测微尺测量。</p>
                </div>
              </li>
              <li>
                <span className="workflow-num">03</span>
                <div>
                  <strong>初筛与鉴别</strong>
                  <p>
                    <Link to="/identify" className="inline-link">图片辅助初筛</Link>只排列鉴别顺序；最终虫种由镜检、抗原/PCR 或分子鉴定确认。
                  </p>
                </div>
              </li>
              <li>
                <span className="workflow-num">04</span>
                <div>
                  <strong>处置与复检</strong>
                  <p>核对物种、体重与禁忌后开具处方；记录用药并安排复检。</p>
                </div>
              </li>
            </ol>
            <Link to="/treatment" className="btn btn-green btn-block">
              <Calculator size={17} aria-hidden /> 打开剂量核对
            </Link>
          </section>

          <section className="rail-card">
            <div className="rail-card-head">
              <div>
                <span className="eyebrow">RECENT</span>
                <h3 className="rail-title">最近查看</h3>
              </div>
              <Clock3 size={19} aria-hidden />
            </div>
            {recent.length > 0 ? (
              <ul className="recent-list">
                {recent.map((p) => (
                  <li key={p.id}>
                    <Link to={`/atlas/${p.id}`} className="recent-link">
                      <ParasiteGlyph category={p.category} size={36} />
                      <span>
                        <strong>{p.name}</strong>
                        <small>{p.latin}</small>
                      </span>
                      <ChevronRight size={16} aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rail-empty">
                <p>还没有浏览记录。从常见虫种或图鉴开始，系统会自动保留最近 6 条。</p>
                <Link to="/atlas" className="text-link">
                  去图鉴看看 <ArrowRight size={15} aria-hidden />
                </Link>
              </div>
            )}
          </section>

          <section className="rail-tip">
            <div className="rail-tip-head">
              <ShieldAlert size={18} aria-hidden />
              <span>今日速记</span>
            </div>
            <p>猫心丝虫抗原检测敏感性有限，抗原阴性不能单独排除感染；需结合抗体、影像与临床。</p>
            <Link to="/atlas/dirofilaria-immitis" className="rail-tip-link">
              查看犬恶丝虫诊疗方案 <ArrowRight size={15} aria-hidden />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  )
}
