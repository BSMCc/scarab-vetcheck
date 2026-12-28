import { Link, useSearchParams } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  HeartPulse,
  Info,
  Pill,
  ShieldAlert,
  Stethoscope,
  Syringe,
} from 'lucide-react'
import { DoseCalculator } from '../components/DoseCalculator'
import { getAllDrugOptions } from '../data/parasites'
import type { Host } from '../data/types'

const OPTIONS = getAllDrugOptions(false)

const HOT_PROTOCOLS = [
  {
    id: 'dirofilaria-immitis',
    tag: '犬心丝虫',
    title: '成人杀虫方案（AHS 2024）',
    dose: '多西环素 10 mg/kg q12h ×28 天',
    extra: '随后美拉索明 2.5 mg/kg 深部肌注，第 60 / 90 / 91 天三剂',
    desc: '须在完成多西环素疗程并间隔约 30 天后开始成人杀虫；全程配合大环内酯类预防与运动限制。',
    icon: HeartPulse,
    tone: 'green',
  },
  {
    id: 'tritrichomonas-foetus',
    tag: '猫三毛滴虫',
    title: '罗尼达唑 14 天方案',
    dose: '罗尼达唑 30 mg/kg 每日 1 次 ×14 天',
    extra: '仅用于确诊猫；超说明书用药',
    desc: '注意神经毒性（共济失调、震颤）与苦味；停药后 2–3 周复查 PCR，不建议自行追加剂量。',
    icon: Activity,
    tone: 'amber',
  },
  {
    id: 'giardia-duodenalis',
    tag: '犬猫贾第虫',
    title: '芬苯达唑 5 天方案',
    dose: '芬苯达唑 50 mg/kg 每日 1 次 ×5 天',
    extra: 'ESCCAP：至少 3 天，理想 5 天',
    desc: '治疗目标为缓解临床症状；治疗后粪检仍可阳性，不要仅凭粪检结果反复无休止用药。',
    icon: Stethoscope,
    tone: 'blue',
  },
  {
    id: 'otodectes-cynotis',
    tag: '耳痒螨 / 螨病',
    title: '塞拉菌素滴剂方案',
    dose: '塞拉菌素 6 mg/kg 体表滴用',
    extra: '耳痒螨/疥螨常每 2 周 1 次 ×2–3 次',
    desc: '所有同住犬猫同步治疗并清洁环境；猫请使用猫用产品，不与犬用滴剂混用。',
    icon: Pill,
    tone: 'blue',
  },
]

const CHECKLIST = [
  '称量实际体重（kg），不要用估算或目测',
  '核对物种、产品批准适应症与给药间隔',
  '确认妊娠、哺乳、幼龄或老年状态',
  '评估肝肾功能与基础病（心丝虫、巴贝斯虫等）',
  '核查合并用药、MDR1 缺陷犬与猫用产品安全性',
  '按实际片剂/滴剂规格取整，记录批号与复诊时间',
]

const SAFETY_NOTES = [
  {
    title: '心丝虫治疗时间轴不能压缩',
    text: 'AHS 2024 推荐先完成 28 天多西环素，并等待约 30 天，再开始第 60/90/91 天的三剂美拉索明。提前或漏用会降低疗效。',
  },
  {
    title: '甲硝唑与罗尼达唑的神经毒性',
    text: '猫对甲硝唑神经毒性更敏感，ESCCAP 将芬苯达唑列为贾第虫首选；罗尼达唑仅用于确诊的猫三毛滴虫，出现共济失调、震颤立即停药。',
  },
  {
    title: '猫严禁使用氯菊酯类犬用滴剂',
    text: '部分犬用驱蚤/驱蜱产品含 permethrin（氯菊酯）或高浓度阿米特拉斯，用于猫可导致震颤、体温升高甚至死亡。请认准猫用标签。',
  },
]

export default function Treatment() {
  const [searchParams] = useSearchParams()
  const hostParam: Host = searchParams.get('host') === 'cat' ? 'cat' : 'dog'
  const protocolParam = searchParams.get('protocol') ?? undefined

  return (
    <div className="page treatment-page">
      <header className="page-head">
        <div>
          <span className="eyebrow">DOSING & SAFETY</span>
          <h1>把 mg/kg 算清楚，也把禁忌看明白。</h1>
          <p>
            根据实际体重换算每次给药总量，并可估算片/粒数。计算只处理算术；<strong>处方审核、说明书核对与病例判断仍由执业兽医完成</strong>。
          </p>
        </div>
        <div className="page-head-badge page-head-badge-amber">
          <ShieldAlert size={17} aria-hidden />
          <span>处方辅助工具</span>
        </div>
      </header>

      <div className="safety-strip">
        <ShieldAlert size={18} aria-hidden />
        <p>
          所有剂量均需按当地批准产品说明书与最新指南核对。超说明书方案已在对应条目中标注；<strong>本页不提供复方产品的自动换算</strong>，请按说明书体重档给药。
        </p>
      </div>

      <div className="treatment-layout">
        <div className="treatment-left">
          <section className="content-card dose-calc-card">
            <div className="card-heading card-heading-slim">
              <span className="section-num">01</span>
              <div>
                <h2>体重剂量换算器</h2>
                <p>选择物种与方案，输入实际体重；可选填产品规格估算片/粒数</p>
              </div>
              <Calculator size={21} aria-hidden />
            </div>
            <DoseCalculator options={OPTIONS} initialHost={hostParam} initialOptionId={protocolParam} />
            <div className="dose-card-foot">
              <Info size={15} aria-hidden />
              <span>
                剂量按每次给药量显示；若为每日多次方案（如 q12h、q8h），每次均按一次体重换算后给药。具体以方案说明与处方为准。
              </span>
            </div>
          </section>

          <section className="content-card checklist-card">
            <div className="card-heading card-heading-slim">
              <span className="section-num">02</span>
              <div>
                <h2>处方前核对清单</h2>
                <p>六个问题，减少可避免的用药差错</p>
              </div>
              <ClipboardCheck size={21} aria-hidden />
            </div>
            <ul className="checklist">
              {CHECKLIST.map((item, index) => (
                <li key={item}>
                  <span className="checklist-num">{index + 1}</span>
                  <span>{item}</span>
                  <CheckCircle2 size={17} aria-hidden />
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="treatment-right">
          <section className="content-card hot-protocols-card">
            <div className="card-heading card-heading-slim">
              <span className="section-num">03</span>
              <div>
                <h2>高频场景速查</h2>
                <p>先看关键方案，再打开完整诊疗建议</p>
              </div>
              <Syringe size={21} aria-hidden />
            </div>
            <div className="hot-protocol-grid">
              {HOT_PROTOCOLS.map((item) => {
                const Icon = item.icon
                return (
                  <article key={item.id} className={`hot-protocol hot-protocol-${item.tone}`}>
                    <div className="hot-protocol-head">
                      <span className={`hot-icon hot-icon-${item.tone}`}>
                        <Icon size={20} aria-hidden />
                      </span>
                      <span className="hot-tag">{item.tag}</span>
                    </div>
                    <h3>{item.title}</h3>
                    <p className="hot-dose">{item.dose}</p>
                    <p className="hot-extra">{item.extra}</p>
                    <p className="hot-desc">{item.desc}</p>
                    <Link to={`/atlas/${item.id}`} className="text-link">
                      查看完整诊疗方案 <ArrowRight size={15} aria-hidden />
                    </Link>
                  </article>
                )
              })}
            </div>
          </section>

          <section className="content-card safety-notes-card">
            <div className="card-heading card-heading-slim">
              <span className="section-num">04</span>
              <div>
                <h2>需要特别解释的用药风险</h2>
                <p>与主人沟通时，建议明确说明的要点</p>
              </div>
              <ShieldAlert size={21} aria-hidden />
            </div>
            <div className="safety-notes">
              {SAFETY_NOTES.map((note, index) => (
                <div key={note.title} className="safety-note">
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{note.title}</h3>
                    <p>{note.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="inline-note">
              <Info size={15} aria-hidden /> 结构化剂量来源于应用知识库中带有明确 mg/kg 基础的指南/说明书方案；没有可靠 mg/kg 数据的条目不会被加入换算器。全部剂量仍须以纸质/电子说明书与最新指南为准。
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
