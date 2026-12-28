import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookMarked,
  CheckCircle2,
  ClipboardPlus,
  FlaskConical,
  Info,
  Pill,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Syringe,
} from 'lucide-react'
import { EvidencePill, DoseModal } from '../components/DoseCalculator'
import { Modal } from '../components/Modal'
import { ParasiteGlyph } from '../components/Brand'
import { HostBadges } from '../components/ParasiteCard'
import { SAMPLE_TYPE_META } from '../lib/imageAnalysis'
import { CATEGORY_META, getParasite, getSimilar, RISK_META } from '../data/parasites'
import { DISCLAIMER_SHORT, SOURCES } from '../data/sources'
import type { DrugOption } from '../data/types'
import { pushRecent } from '../lib/storage'
import NotFound from './NotFound'

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function ParasiteDetail() {
  const { id } = useParams()
  const parasite = getParasite(id)
  const [doseOption, setDoseOption] = useState<DrugOption | null>(null)

  useEffect(() => {
    if (parasite) pushRecent(parasite.id)
  }, [parasite])

  if (!parasite) return <NotFound />

  const p = parasite
  const cat = CATEGORY_META[p.category]
  const risk = RISK_META[p.risk]
  const similar = getSimilar(p, 3)
  const first = p.treatment.first
  const alternatives = p.treatment.alternatives

  const renderDrugs = (options: DrugOption[], compact = false) =>
    options.map((option) => (
      <div key={`${option.id}-${option.drug}`} className={`drug-row ${compact ? 'drug-row-compact' : ''}`}>
        <div className="drug-row-head">
          <div className="drug-name">
            <strong>{option.drug}</strong>
            {option.drugEn && <span>{option.drugEn}</span>}
          </div>
          <div className="drug-tags">
            <HostBadges hosts={option.species} compact />
            <EvidencePill evidence={option.evidence} />
          </div>
        </div>
        <div className="drug-dose-line">
          <Syringe size={16} aria-hidden />
          <span>{option.doseText}</span>
        </div>
        <div className="drug-duration">
          <span className="drug-duration-label">疗程 / 频次</span>
          <span>{option.duration}</span>
        </div>
        {option.notes && <p className="drug-note">{option.notes}</p>}
        {option.dosing && (
          <div className="drug-row-foot">
            <span>
              结构化剂量：{option.dosing.minMgPerKg === option.dosing.maxMgPerKg ? option.dosing.minMgPerKg : `${option.dosing.minMgPerKg}–${option.dosing.maxMgPerKg}`} mg/kg
            </span>
            <button type="button" className="btn btn-green btn-sm" onClick={() => setDoseOption(option)}>
              按体重换算 <ArrowRight size={14} aria-hidden />
            </button>
          </div>
        )}
      </div>
    ))

  return (
    <div className="page detail-page">
      <div className="detail-topline">
        <Link to="/atlas" className="back-link">
          <ArrowLeft size={16} aria-hidden /> 返回寄生虫图鉴
        </Link>
        <span className="detail-updated" title="剂量请以最新说明书与指南为准">资料版本 2026.12</span>
      </div>

      <header className="detail-hero">
        <div className="detail-hero-main">
          <div className="eyebrow-row">
            <span className="category-label" style={{ color: cat.accent, background: cat.soft }}>
              {cat.label} · {cat.en}
            </span>
            <span className="risk-pill" style={{ color: risk.color, background: risk.bg }}>
              {risk.label}
            </span>
            {p.zoonotic && (
              <span className="zoonotic-tag">
                <ShieldAlert size={13} aria-hidden /> 人兽共患
              </span>
            )}
          </div>
          <h1>{p.name}</h1>
          <p className="detail-latin">{p.latin}</p>
          <p className="detail-en">{p.en}</p>
          {p.aliases.length > 0 && (
            <p className="detail-aliases">
              <span>常见别名</span>
              {p.aliases.join(' · ')}
            </p>
          )}
          <p className="detail-summary">{p.summary}</p>
          <div className="key-points">
            {p.keyPoints.map((point, index) => (
              <div key={point} className="key-point">
                <span className="key-point-index">{String(index + 1).padStart(2, '0')}</span>
                <p>{point}</p>
              </div>
            ))}
          </div>
          <div className="button-row">
            <Link to={`/cases?new=1&parasite=${p.id}`} className="btn btn-green">
              <ClipboardPlus size={17} aria-hidden /> 新建检验记录
            </Link>
            <button type="button" className="btn btn-secondary" onClick={() => scrollToId('treatment')}>
              <Pill size={17} aria-hidden /> 查看治疗方案
            </button>
          </div>
        </div>
        <div className="detail-hero-art">
          <ParasiteGlyph category={p.category} size={148} />
          <div className="detail-art-caption">
            <span>形态示意</span>
            <HostBadges hosts={p.hosts} />
          </div>
        </div>
      </header>

      <div className="detail-layout">
        <div className="detail-main">
          <section className="content-card" aria-labelledby="overview-title">
            <div className="card-heading">
              <span className="section-num">01</span>
              <div>
                <h2 id="overview-title">病原概览</h2>
                <p>宿主、寄生部位、传播方式与典型表现</p>
              </div>
              <Info size={21} aria-hidden />
            </div>
            <div className="fact-grid">
              <div className="fact-item">
                <span className="fact-label">寄生部位</span>
                <p>{p.sites.join('、')}</p>
              </div>
              <div className="fact-item">
                <span className="fact-label">排卵前期 / 潜伏期</span>
                <p>{p.prepatent ?? '因虫种、感染量与宿主状态而异'}</p>
              </div>
              <div className="fact-item fact-item-wide">
                <span className="fact-label">感染途径</span>
                <ul className="tick-list">
                  {p.transmission.map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={15} aria-hidden /> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="fact-item fact-item-wide">
                <span className="fact-label">典型表现</span>
                <ul className="tick-list">
                  {p.symptoms.map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={15} aria-hidden /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="content-card" aria-labelledby="morphology-title">
            <div className="card-heading">
              <span className="section-num">02</span>
              <div>
                <h2 id="morphology-title">识别要点</h2>
                <p>形态学初筛之后，用测微尺与镜下结构确认</p>
              </div>
              <BookMarked size={21} aria-hidden />
            </div>
            <div className="morph-meta">
              <div>
                <span>检查样本</span>
                <strong>{p.morphology.specimen}</strong>
              </div>
              <div>
                <span>大小 / 尺度</span>
                <strong>{p.morphology.size}</strong>
              </div>
            </div>
            <div className="morph-columns">
              <div>
                <h3 className="subhead subhead-ok">支持特征</h3>
                <ul className="tick-list">
                  {p.morphology.hallmarks.map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={15} aria-hidden /> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="subhead subhead-warn">易混淆 / 判读陷阱</h3>
                <ul className="warn-list">
                  {p.morphology.pitfalls.map((item) => (
                    <li key={item}>
                      <AlertTriangle size={15} aria-hidden /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="inline-note">
              {p.category === 'arthropod'
                ? SAMPLE_TYPE_META.skin.label + '：体表或皮肤采样后，在放大设备下先确认虫体轮廓、足/口器等附着结构。'
                : p.category === 'protozoa'
                  ? '原虫卵囊/包囊体积小、折光弱，常需染色、粪抗原或 PCR 辅助；不要仅凭一次镜检阴性排除。'
                  : '虫卵形态受染色、漂浮液与焦距影响；同一视野应寻找多个一致结构，并用测微尺记录尺寸。'}
            </p>
          </section>

          <section className="content-card" aria-labelledby="diagnosis-title">
            <div className="card-heading">
              <span className="section-num">03</span>
              <div>
                <h2 id="diagnosis-title">诊断路径</h2>
                <p>从初筛到确认的推荐检查顺序</p>
              </div>
              <Stethoscope size={21} aria-hidden />
            </div>
            <ol className="diagnosis-list">
              {p.diagnosis.map((test, index) => (
                <li key={test.label}>
                  <span className="diagnosis-index">{index + 1}</span>
                  <div>
                    <h3>{test.label}</h3>
                    <p>{test.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="content-card treatment-card" id="treatment" aria-labelledby="treatment-title">
            <div className="card-heading">
              <span className="section-num">04</span>
              <div>
                <h2 id="treatment-title">治疗方案</h2>
                <p>先核对物种、体重、妊娠状态与禁忌，再决定用药</p>
              </div>
              <Pill size={21} aria-hidden />
            </div>

            <div className="treatment-block">
              <div className="treatment-block-head">
                <h3>一线方案</h3>
                <span className="treatment-block-hint">按当地批准产品与最新指南选择</span>
              </div>
              {first.length > 0 ? (
                <div className="drug-list">{renderDrugs(first)}</div>
              ) : (
                <div className="no-drug-box">
                  <Info size={18} aria-hidden />
                  <p>该虫种尚无被广泛认可的常规特效抗原虫药，处理以支持治疗、纠正脱水和卫生管理为主；详见下方支持治疗与注意事项。</p>
                </div>
              )}
            </div>

            {alternatives.length > 0 && (
              <div className="treatment-block">
                <div className="treatment-block-head">
                  <h3>替代 / 二线方案</h3>
                  <span className="treatment-block-hint">适用于耐药、禁忌或不可及时</span>
                </div>
                <div className="drug-list">{renderDrugs(alternatives, true)}</div>
              </div>
            )}

            <div className="treatment-support-grid">
              <div className="support-box">
                <h3>
                  <CheckCircle2 size={18} aria-hidden /> 支持治疗与院内处置
                </h3>
                <ul className="tick-list">
                  {p.treatment.supportive.map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={15} aria-hidden /> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="caution-box">
                <h3>
                  <ShieldAlert size={18} aria-hidden /> 用药安全与禁忌
                </h3>
                <ul className="warn-list">
                  {p.treatment.cautions.map((item) => (
                    <li key={item}>
                      <AlertTriangle size={15} aria-hidden /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="inline-note">
              <ShieldCheck size={15} aria-hidden /> 以上剂量为指南/说明书常用方案的资料整理；超说明书用药需由执业兽医根据当地法规、产品可及性与病例情况决定，并取得主人知情同意。
            </p>
          </section>

          <section className="content-card" aria-labelledby="prevention-title">
            <div className="card-heading">
              <span className="section-num">05</span>
              <div>
                <h2 id="prevention-title">预防与复检</h2>
                <p>把治疗延伸到环境管理与随访，减少再感染</p>
              </div>
              <ShieldCheck size={21} aria-hidden />
            </div>
            <div className="two-column-lists">
              <div>
                <h3 className="subhead">预防要点</h3>
                <ul className="tick-list">
                  {p.prevention.map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={15} aria-hidden /> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="subhead">复检与随访</h3>
                <ul className="tick-list">
                  {p.followUp.map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={15} aria-hidden /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            {(p.publicHealth || p.zoonosisNote) && (
              <div className="public-health-box">
                <div className="public-health-head">
                  <ShieldAlert size={18} aria-hidden />
                  <strong>公共卫生提示{p.zoonotic ? ' · 人兽共患' : ''}</strong>
                </div>
                <p>{p.publicHealth ?? p.zoonosisNote}</p>
                {p.publicHealth && p.zoonosisNote && <p className="public-health-extra">{p.zoonosisNote}</p>}
              </div>
            )}
          </section>

          <section className="content-card" aria-labelledby="references-title">
            <div className="card-heading card-heading-slim">
              <span className="section-num">06</span>
              <div>
                <h2 id="references-title">参考资料</h2>
                <p>数据与用药方案的主要依据</p>
              </div>
              <FlaskConical size={20} aria-hidden />
            </div>
            <ul className="reference-list">
              {p.refs.map((key) => {
                const source = SOURCES[key]
                return (
                  <li key={key}>
                    <div>
                      <strong>{source.label}</strong>
                      <span>{source.detail}</span>
                    </div>
                    {source.url && (
                      <a href={source.url} target="_blank" rel="noreferrer" className="text-link">
                        访问来源 <ArrowRight size={14} aria-hidden />
                      </a>
                    )}
                  </li>
                )
              })}
            </ul>
            <p className="inline-note">{DISCLAIMER_SHORT}</p>
          </section>
        </div>

        <aside className="detail-rail" aria-label="补充信息">
          <section className="rail-card detail-cta-card">
            <span className="eyebrow eyebrow-green">FOR THIS CASE</span>
            <h2>把这条虫种带进检验记录</h2>
            <p>记录患宠信息、样本方法与镜检备注，生成的辅助记录单可一键打印或导出 PDF。</p>
            <Link to={`/cases?new=1&parasite=${p.id}`} className="btn btn-green btn-block">
              <ClipboardPlus size={17} aria-hidden /> 新建检验记录
            </Link>
          </section>

          <section className="rail-card quick-facts-card">
            <h2 className="rail-title">速查卡</h2>
            <dl className="quick-facts">
              <div>
                <dt>分类</dt>
                <dd>{cat.label}</dd>
              </div>
              <div>
                <dt>宿主</dt>
                <dd>
                  <HostBadges hosts={p.hosts} compact />
                </dd>
              </div>
              <div>
                <dt>公共卫生等级</dt>
                <dd>{risk.label}</dd>
              </div>
              <div>
                <dt>人兽共患</dt>
                <dd>{p.zoonotic ? '是 · 见公共卫生提示' : '否'}</dd>
              </div>
              <div>
                <dt>首位一线方案</dt>
                <dd>{first[0]?.drug ?? (alternatives[0] ? `${alternatives[0].drug}（二线/辅助）` : '支持治疗为主')}</dd>
              </div>
            </dl>
          </section>

          {similar.length > 0 && (
            <section className="rail-card">
              <div className="rail-card-head">
                <div>
                  <span className="eyebrow">DIFFERENTIAL</span>
                  <h2 className="rail-title">相似虫种 / 常见混淆</h2>
                </div>
              </div>
              <ul className="similar-list">
                {similar.map((item) => (
                  <li key={item.id}>
                    <Link to={`/atlas/${item.id}`} className="similar-link">
                      <ParasiteGlyph category={item.category} size={42} />
                      <span>
                        <strong>{item.name}</strong>
                        <small>{item.latin}</small>
                      </span>
                      <ArrowRight size={15} aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <p className="rail-disclaimer">
            <ShieldCheck size={15} aria-hidden /> 本页内容为临床检验与处方辅助资料，不能替代执业兽医对个体病例的判断。
          </p>
        </aside>
      </div>

      <Modal
        open={Boolean(doseOption)}
        onClose={() => setDoseOption(null)}
        title="按体重换算"
        subtitle="仅作线性数学换算；请核对物种、体重、产品规格与说明书"
        size="sm"
      >
        <DoseModal open={Boolean(doseOption)} onClose={() => setDoseOption(null)} option={doseOption} preferredSpecies="all" />
      </Modal>
    </div>
  )
}
