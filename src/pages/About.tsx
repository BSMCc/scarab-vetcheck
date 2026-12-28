import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  Info,
  Laptop,
  Lock,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { Logo, ParasiteGlyph } from '../components/Brand'
import { CATEGORY_COUNTS, CATEGORY_ORDER, PARASITES, ZOONOTIC_COUNT } from '../data/parasites'
import { DATA_VERSION, DISCLAIMER_SHORT, SOURCE_ORDER, SOURCES } from '../data/sources'

const APP_VERSION = '1.0.0'
const PLUGIN_NAME = 'dsh-vision-router'
const PLUGIN_VERSION = '3.8.1'
const PLUGIN_URL = 'https://github.com/ysr666/dsh-vision-router'

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const LIMITS = [
  '不能替代显微镜检查、测微尺测量、粪抗原/PCR 或分子鉴定',
  '图片初筛是规则化的轮廓/颜色/相对大小评分，不是经临床验证的诊断 AI',
  '剂量换算只是 mg/kg 的线性算术，不复核处方合理性',
  '未覆盖所有罕见虫种、混合感染与特殊宿主；请结合当地流行病学',
]

const CAPABILITIES = [
  '结构化形态学初筛：图像质量、轮廓、相对大小与颜色提示',
  '国内常见犬猫寄生虫 34 种：检索、鉴别要点、诊疗方案与复检建议',
  '基于体重的 mg/kg 剂量换算，附产品规格估算与超说明书标记',
  '检验辅助记录、打印记录单与 JSON 备份（仅本机浏览器）',
  '离线 PWA：安装到手机主屏幕或电脑桌面，无网络时可继续使用',
]

export default function About() {
  const location = useLocation()
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null)

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault()
      setInstallEvent(event as InstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall)
  }, [])

  useEffect(() => {
    if (!location.hash) return
    const id = location.hash.replace('#', '')
    const timer = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120)
    return () => window.clearTimeout(timer)
  }, [location.hash])

  const promptInstall = async () => {
    if (!installEvent) return
    await installEvent.prompt()
    setInstallEvent(null)
  }

  return (
    <div className="page about-page">
      <header className="page-head">
        <div>
          <span className="eyebrow">ABOUT · v{APP_VERSION}</span>
          <h1>为院内检验而做，也清楚自己的边界。</h1>
          <p>圣甲虫宠检是一款面向宠物医院检验科与临床医生的寄生虫检验辅助工具。它把“查虫种、排鉴别、核剂量、留记录”放在一个离线可用的界面里，同时把诊断权保留给执业兽医。</p>
        </div>
        <div className="page-head-badge">
          <DataBanner />
        </div>
      </header>

      <section className="about-intro-grid">
        <article className="about-card about-brand-card">
          <div className="about-brand-top">
            <Logo size={58} tile />
            <div>
              <h2>圣甲虫宠检 <span>SCARAB VETCHECK</span></h2>
              <p>宠物寄生虫检验辅助 · 手机 / 电脑双端 PWA</p>
            </div>
          </div>
          <dl className="about-facts">
            <div>
              <dt>版本</dt>
              <dd>v{APP_VERSION}</dd>
            </div>
            <div>
              <dt>资料版本</dt>
              <dd>{DATA_VERSION}</dd>
            </div>
            <div>
              <dt>收录虫种</dt>
              <dd>{PARASITES.length} 种（线虫 {CATEGORY_COUNTS.nematode} · 绦虫 {CATEGORY_COUNTS.cestode} · 吸虫 {CATEGORY_COUNTS.trematode} · 原虫 {CATEGORY_COUNTS.protozoa} · 节肢动物 {CATEGORY_COUNTS.arthropod}）</dd>
            </div>
            <div>
              <dt>人兽共患</dt>
              <dd>{ZOONOTIC_COUNT} 种，附公共卫生提示</dd>
            </div>
            <div>
              <dt>数据存储</dt>
              <dd>浏览器本地；无账号、无云端同步</dd>
            </div>
          </dl>
          <p className="about-summary">
            面向执业兽医与检验人员。搜索、图鉴、剂量计算、图像初筛和记录均可在本机离线完成；题目为“辅助”，意味着最终的诊断与处方仍由你负责。
          </p>
        </article>

        <article className="about-card vision-card" id="vision">
          <div className="vision-head">
            <div className="vision-icon">
              <Bot size={28} aria-hidden />
            </div>
            <div>
              <span className="eyebrow eyebrow-green">VISION PLUGIN · INSTALLED</span>
              <h2>已安装识图插件</h2>
            </div>
            <span className="installed-badge">
              <CheckCircle2 size={15} aria-hidden /> 已安装并验证
            </span>
          </div>
          <div className="vision-plugin-name">
            <code>{PLUGIN_NAME}</code>
            <span>v{PLUGIN_VERSION}</span>
          </div>
          <p>
            在 DSH 插件市场（dshmarket）的 vision 分类中检索并安装。它为纯文本的 DSH 会话补上视觉工具（如 <code>vision_describe</code>、<code>vision_ocr</code>、<code>vision_crop</code>），无需额外 API Key 即可使用内置视觉兜底。
          </p>
          <div className="vision-usage">
            <div>
              <span className="vision-step">01</span>
              <p>在应用中完成本地形态初筛，复制「复核提示词」。</p>
            </div>
            <div>
              <span className="vision-step">02</span>
              <p>在 DSH 会话中粘贴原始图像，再粘贴提示词并发送。</p>
            </div>
            <div>
              <span className="vision-step">03</span>
              <p>视觉工具读取图像，按形态特征逐项回答；你据此回到镜下确认。</p>
            </div>
          </div>
          <div className="vision-verification">
            <strong>
              <Sparkles size={15} aria-hidden /> 验证记录（合成示教图）
            </strong>
            <p>
              本环境已通过该插件的 <code>vision_describe</code> 识别合成弓首蛔虫卵示教图。返回结果为结构化 JSON：视野中 4 个近圆形厚壁结构，首先提示「弓首蛔虫/弓蛔虫型厚壳圆卵」；同时明确指出缺少标尺与壳面纹理，需与带绦虫卵等鉴别，不能据此确诊，并排除了钩虫卵、鞭虫卵与球虫卵囊。
            </p>
          </div>
          <div className="vision-links">
            <a href={PLUGIN_URL} target="_blank" rel="noreferrer" className="text-link">
              查看插件文档 <ExternalLink size={14} aria-hidden />
            </a>
            <span>本应用的本地初筛不等同于该插件；两者可配合使用。</span>
          </div>
        </article>
      </section>

      <div className="about-two-col">
        <section className="content-card">
          <div className="card-heading card-heading-slim">
            <span className="section-num">01</span>
            <div>
              <h2>它能帮你做什么</h2>
              <p>围绕院内寄生虫检验的真实步骤设计</p>
            </div>
            <CheckCircle2 size={21} aria-hidden />
          </div>
          <ul className="about-list about-list-yes">
            {CAPABILITIES.map((item) => (
              <li key={item}>
                <CheckCircle2 size={17} aria-hidden /> {item}
              </li>
            ))}
          </ul>
          <div className="category-glyph-row" aria-hidden="true">
            {CATEGORY_ORDER.map((cat) => (
              <ParasiteGlyph key={cat} category={cat} size={46} />
            ))}
          </div>
        </section>

        <section className="content-card">
          <div className="card-heading card-heading-slim">
            <span className="section-num">02</span>
            <div>
              <h2>它不能替代什么</h2>
              <p>这些边界请在每次使用前默念一遍</p>
            </div>
            <ShieldAlert size={21} aria-hidden />
          </div>
          <ul className="about-list about-list-no">
            {LIMITS.map((item) => (
              <li key={item}>
                <XCircle size={17} aria-hidden /> {item}
              </li>
            ))}
          </ul>
          <div className="about-warning">
            <ShieldAlert size={18} aria-hidden />
            <p>{DISCLAIMER_SHORT}</p>
          </div>
        </section>
      </div>

      <section className="content-card about-section" id="how-it-works">
        <div className="card-heading card-heading-slim">
          <span className="section-num">03</span>
          <div>
            <h2>院内使用流程</h2>
            <p>把 AI 放在“排序鉴别”的位置，把决定权留给镜检与临床</p>
          </div>
          <ScanLine size={21} aria-hidden />
        </div>
        <div className="about-workflow">
          {[
            { icon: ScanLine, title: '本地初筛', text: '上传/拍摄图像，先看图像质量是否可用于判读，再得到最多 3 个候选虫种及鉴别提示。' },
            { icon: Bot, title: '语义复核（可选）', text: '需要时把原图与提示词交给已安装的 dsh-vision-router，获得对壳纹、卵塞、附肢等细节的文字复核。' },
            { icon: Database, title: '回到镜下确认', text: '用测微尺测量，核对壳壁、胚膜、卵塞或附肢；必要时做粪抗原、PCR 或分子鉴定。' },
            { icon: ShieldCheck, title: '处置、记录与复检', text: '按物种、体重、说明书与指南确定方案；记录检验辅助记录单，并向主人交代复检与公共卫生注意事项。' },
          ].map((step, index) => {
            const Icon = step.icon
            return (
              <div key={step.title} className="about-workflow-step">
                <span className="about-step-index">{String(index + 1).padStart(2, '0')}</span>
                <span className="about-step-icon">
                  <Icon size={21} aria-hidden />
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            )
          })}
        </div>
      </section>

      <div className="about-two-col">
        <section className="content-card about-section" id="install">
          <div className="card-heading card-heading-slim">
            <span className="section-num">04</span>
            <div>
              <h2>安装为手机 / 电脑应用</h2>
              <p>PWA 可从浏览器安装，无需应用商店</p>
            </div>
            <Download size={21} aria-hidden />
          </div>
          {installEvent && (
            <button type="button" className="btn btn-green btn-block install-btn" onClick={() => void promptInstall()}>
              <Download size={17} aria-hidden /> 立即安装到当前设备
            </button>
          )}
          <div className="install-grid">
            <div className="install-item">
              <Smartphone size={21} aria-hidden />
              <div>
                <strong>Android</strong>
                <p>用 Chrome 打开本应用，点右上角菜单 →「安装应用」或「添加到主屏幕」。</p>
              </div>
            </div>
            <div className="install-item">
              <Smartphone size={21} aria-hidden />
              <div>
                <strong>iPhone / iPad</strong>
                <p>用 Safari 打开，点「分享」→「添加到主屏幕」。离线缓存与安装体验取决于系统版本与浏览器，请以当前设备实际表现为准。</p>
              </div>
            </div>
            <div className="install-item">
              <Laptop size={21} aria-hidden />
              <div>
                <strong>Windows / macOS</strong>
                <p>用 Edge 或 Chrome 打开，地址栏右侧的安装图标或菜单 →「安装圣甲虫宠检」。安装后可从桌面图标全屏打开。</p>
              </div>
            </div>
            <div className="install-item">
              <ShieldCheck size={21} aria-hidden />
              <div>
                <strong>首次加载后离线可用</strong>
                <p>核心页面、图鉴、剂量换算和本地初筛均已缓存。记录数据仅存于当前浏览器/设备，不同设备不会自动同步。</p>
              </div>
            </div>
          </div>
          <p className="inline-note">
            <Info size={15} aria-hidden /> 手机访问：让电脑与本应用运行在同一局域网，用电脑 IP + 预览端口（默认 4173）访问即可；正式部署到院内 HTTPS 地址后，安装体验更完整。
          </p>
        </section>

        <section className="content-card about-section" id="privacy">
          <div className="card-heading card-heading-slim">
            <span className="section-num">05</span>
            <div>
              <h2>隐私与数据</h2>
              <p>尽量少收集，能本地就本地</p>
            </div>
            <Lock size={21} aria-hidden />
          </div>
          <ul className="about-list about-list-plain">
            <li><CheckCircle2 size={17} aria-hidden /> 本应用没有账号系统、分析埋点或云端数据库；检索、剂量换算与图像初筛全部在浏览器内完成。</li>
            <li><CheckCircle2 size={17} aria-hidden /> 上传的图片不会被本应用上传或保存到服务器；预览用的对象 URL 在离开页面或清空图像后释放。</li>
            <li><CheckCircle2 size={17} aria-hidden /> 检验记录保存在浏览器 localStorage 中，仅当前设备/浏览器可见。清理站点数据、隐私模式或更换设备后不会保留，请用「导出 JSON」自行备份。</li>
            <li><CheckCircle2 size={17} aria-hidden /> PWA Service Worker 只缓存应用静态文件，便于离线使用。请在输入记录时避免填写主人身份证号、住址等敏感个人信息。</li>
          </ul>
          <div className="privacy-plugin-note">
            <strong>关于 DSH 识图插件的数据流向</strong>
            <p>
              {PLUGIN_NAME} 由 DSH 独立管理，其默认配置可能把图片与提示词发送到云端视觉服务（含免费兜底端点），以插件当时的设置与隐私条款为准。处理敏感临床图像时，请先在 DSH 中切换到本地视觉后端并启用“仅本地视觉”，或不要使用云端复核。
            </p>
          </div>
        </section>
      </div>

      <section className="content-card about-section" id="sources">
        <div className="card-heading card-heading-slim">
          <span className="section-num">06</span>
          <div>
            <h2>资料与方法来源</h2>
            <p>知识库参考的公开指南、手册与教材；具体产品剂量仍以当地批准说明书为准</p>
          </div>
          <Database size={21} aria-hidden />
        </div>
        <div className="source-grid">
          {SOURCE_ORDER.map((key) => {
            const source = SOURCES[key]
            return (
              <article key={key} className="source-item">
                <div className="source-item-head">
                  <span className="source-tag">{source.tag}</span>
                  {source.url && (
                    <a href={source.url} target="_blank" rel="noreferrer" className="icon-btn" aria-label={`访问 ${source.label}`}>
                      <ExternalLink size={15} aria-hidden />
                    </a>
                  )}
                </div>
                <h3>{source.label}</h3>
                <p>{source.detail}</p>
              </article>
            )
          })}
        </div>
        <div className="about-method-note">
          <h3>关于知识库与剂量整理</h3>
          <p>
            虫种条目、诊断路径、治疗与预防内容由指南、兽医手册与国内教材交叉整理，并在应用内标注“指南推荐 / 说明书内 / 超说明书经验方案”。部分犬猫罕见病（如日本血吸虫、曼氏迭宫绦虫、猫利什曼病）的临床证据有限，已在对应条目中明确提示需专科评估。任何剂量在用于具体病例前，都应再次核对当地产品说明书、物种批准情况、体重、肝肾功能、妊娠/哺乳状态与合并用药。
          </p>
          <p>
            AHS 2024 心丝虫方案的时间轴（多西环素 28 天 → 等待约 30 天 → 美拉索明第 60/90/91 天三剂）与 2024 指南一致；“仅用大环内酯类慢杀成虫”方案该指南不推荐，应用中已注明。图片初筛的算法说明、合成示教图生成脚本、插件验证记录随附在交付文档中。
          </p>
        </div>
      </section>

      <section className="about-final-card">
        <div>
          <span className="eyebrow eyebrow-on-dark">A NOTE TO THE CLINICIAN</span>
          <h2>工具把线索排好队列，<br />判断仍然来自你。</h2>
          <p>请始终把镜检、病史与实验室结果放在一起看。若应用给出的提示与临床表现不一致，应相信可复核的证据，并记录下分歧——这也是我们把“辅助”写进名字的原因。</p>
        </div>
        <div className="about-final-mark">
          <Logo size={82} />
          <span>圣甲虫宠检 · v{APP_VERSION}</span>
        </div>
      </section>
    </div>
  )
}

function DataBanner() {
  return (
    <>
      <div className="about-head-icon">
        <Sparkles size={15} aria-hidden />
      </div>
      <span>数据版本 {DATA_VERSION}</span>
      <Link to="/atlas" className="about-head-link">
        查看图鉴 <ArrowRight size={14} aria-hidden />
      </Link>
    </>
  )
}
