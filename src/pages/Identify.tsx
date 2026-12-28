import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, DragEvent, ClipboardEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Camera,
  Check,
  CheckCircle2,
  ClipboardPlus,
  Copy,
  FlaskConical,
  ImagePlus,
  Info,
  LoaderCircle,
  Lock,
  Microscope,
  ScanLine,
  ShieldAlert,
  Sparkles,
  Upload,
  X,
} from 'lucide-react'
import { ParasiteGlyph } from '../components/Brand'
import { HostBadges } from '../components/ParasiteCard'
import { CATEGORY_META, getParasite } from '../data/parasites'
import type { Host } from '../data/types'
import { DEMO_SAMPLES, assetUrl } from '../lib/demoSamples'
import type { DemoSample } from '../lib/demoSamples'
import {
  ANALYSIS_METHOD_NOTE,
  SAMPLE_TYPE_META,
  analyzeImage,
} from '../lib/imageAnalysis'
import type { AnalysisResult, Candidate, DetectionObject, SampleType } from '../lib/imageAnalysis'
import { setPendingPrefill } from '../lib/storage'

const HOST_OPTIONS: Array<{ value: Host | 'all'; label: string }> = [
  { value: 'dog', label: '犬' },
  { value: 'cat', label: '猫' },
  { value: 'all', label: '未指定' },
]

const SAMPLE_ICON: Record<SampleType, typeof Microscope> = {
  fecal: Microscope,
  skin: FlaskConical,
}

function hostLabel(host: Host | 'all'): string {
  return host === 'dog' ? '犬' : host === 'cat' ? '猫' : '未指定宿主'
}

function bandClass(candidate: Candidate): string {
  return candidate.band === 'high' ? 'candidate-high' : candidate.band === 'medium' ? 'candidate-medium' : 'candidate-low'
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fall through to legacy path */
  }
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

interface AnalyzedMeta {
  sampleType: SampleType
  host: Host | 'all'
  name: string
  kind: 'upload' | 'demo'
  demoId: string | null
}

export default function Identify() {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const objectUrlRef = useRef<string | null>(null)
  const [sampleType, setSampleType] = useState<SampleType>('fecal')
  const [host, setHost] = useState<Host | 'all'>('dog')
  const [imageSrc, setImageSrc] = useState<string | null>(null)
  const [imageName, setImageName] = useState('')
  const [imageKind, setImageKind] = useState<'upload' | 'demo' | null>(null)
  const [demoId, setDemoId] = useState<string | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [stage, setStage] = useState('')
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [analyzedMeta, setAnalyzedMeta] = useState<AnalyzedMeta | null>(null)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showBoxes, setShowBoxes] = useState(true)

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    }
  }, [])

  const clearResultState = () => {
    setResult(null)
    setAnalyzedMeta(null)
    setError('')
  }

  const changeSampleType = (next: SampleType) => {
    setSampleType(next)
    clearResultState()
  }

  const changeHost = (next: Host | 'all') => {
    setHost(next)
    clearResultState()
  }

  const acceptFile = useCallback((file: File | null | undefined) => {
    if (!file) return
    clearResultState()
    if (!file.type.startsWith('image/')) {
      setError('请选择图片文件（JPG、PNG 或 WebP）。')
      return
    }
    if (file.size > 15 * 1024 * 1024) {
      setError('图像超过 15 MB，请先压缩或截图后再上传。')
      return
    }
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    const url = URL.createObjectURL(file)
    objectUrlRef.current = url
    setImageSrc(url)
    setImageName(file.name || '未命名图像')
    setImageKind('upload')
    setDemoId(null)
    setShowBoxes(true)
  }, [])

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.files
      if (!items || items.length === 0) return
      const file = Array.from(items).find((f) => f.type.startsWith('image/'))
      if (file) {
        event.preventDefault()
        acceptFile(file)
      }
    }
    document.addEventListener('paste', onPaste as unknown as EventListener)
    return () => document.removeEventListener('paste', onPaste as unknown as EventListener)
  }, [acceptFile])

  const runAnalysis = async (override?: { src: string; sampleType: SampleType; host: Host | 'all'; name: string; kind: 'upload' | 'demo'; demoId: string | null }) => {
    const src = override?.src ?? imageSrc
    const type = override?.sampleType ?? sampleType
    const selectedHost = override?.host ?? host
    const name = override?.name ?? imageName
    const kind = override?.kind ?? imageKind ?? 'upload'
    const selectedDemoId = override?.demoId ?? demoId
    if (!src) {
      setError('请先选择或拖入一张图片。')
      return
    }
    setError('')
    setIsAnalyzing(true)
    setResult(null)
    setStage('正在检查图像质量…')
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 180))
      setStage('正在检测形态结构…')
      await new Promise((resolve) => window.setTimeout(resolve, 220))
      const res = await analyzeImage(src, type, selectedHost)
      setStage('正在对照形态谱…')
      await new Promise((resolve) => window.setTimeout(resolve, 160))
      setResult(res)
      setAnalyzedMeta({ sampleType: type, host: selectedHost, name, kind, demoId: selectedDemoId })
      setShowBoxes(true)
      // On narrow screens the result appears above the demo gallery; bring it
      // into view so clicking a sample feels like a complete action.
      window.setTimeout(() => {
        if (window.matchMedia('(max-width: 1120px)').matches) {
          document.querySelector('.result-stack')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }, 180)
    } catch {
      setError('图像分析失败，请确认文件为可读取的图片（JPG/PNG/WebP）后重试。')
    } finally {
      setIsAnalyzing(false)
      setStage('')
    }
  }

  const selectDemo = (demo: DemoSample) => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
    const url = assetUrl(demo.file)
    setSampleType(demo.sampleType)
    setHost(demo.host)
    setImageSrc(url)
    setImageName(`合成示教图 · ${demo.label}`)
    setImageKind('demo')
    setDemoId(demo.id)
    setError('')
    setShowBoxes(true)
    void runAnalysis({ src: url, sampleType: demo.sampleType, host: demo.host, name: `合成示教图 · ${demo.label}`, kind: 'demo', demoId: demo.id })
  }

  const clearImage = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
    setImageSrc(null)
    setImageName('')
    setImageKind(null)
    setDemoId(null)
    clearResultState()
    setIsAnalyzing(false)
  }

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    acceptFile(event.target.files?.[0])
    event.target.value = ''
  }

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    acceptFile(event.dataTransfer.files?.[0])
  }

  const overlayObjects = useMemo(() => {
    if (!result || result.objects.length === 0) return []
    const primaryArea = result.objects[0].areaRatio
    return result.objects.filter((o) => o.isPrimary || o.areaRatio >= primaryArea * 0.3).slice(0, 6)
  }, [result])

  const candidateName = (c: Candidate) => getParasite(c.parasiteId)?.name ?? c.parasiteId

  const promptText = useMemo(() => {
    if (!result || !analyzedMeta) return ''
    const candidateText =
      result.candidates.length > 0
        ? result.candidates.map((c, i) => `${i + 1}. ${candidateName(c)}（${c.bandLabel}，本地规则匹配度 ${c.percent}%）`).join('\n')
        : '无候选（本地未检出足够可靠的形态匹配）'
    return [
      '你是兽医寄生虫形态学复核助手。以下为「圣甲虫宠检」应用的本地初筛信息，仅用于安排鉴别顺序，请不要直接下诊断。',
      '',
      `样本类型：${SAMPLE_TYPE_META[analyzedMeta.sampleType].label}`,
      `宿主：${hostLabel(analyzedMeta.host)}`,
      `图像来源：${analyzedMeta.kind === 'demo' ? '应用内置的合成示教示意图（不是真实临床照片）' : '用户上传的镜检/体表图像'}`,
      `本地图像质量评分：${result.quality.score} / 100（等级 ${result.quality.grade}）`,
      `本地检测到的主要结构：${result.primaryShape ?? '未检出'} / ${result.primaryColor ?? '—'}`,
      '本地候选：',
      candidateText,
      '',
      '请只依据图像中实际可见的内容回答，用中文输出：',
      '1) 客观描述主要结构的形状、大小相对比例、壳壁/内部结构/附肢等可见特征；',
      '2) 判断最可能的虫种或类别，并说明与哪些相似虫种需要鉴别；',
      '3) 指出与本地候选不一致之处，以及需要补充的测量、染色、粪抗原/PCR 或其他检查；',
      '4) 明确说明不确定性，并提醒最终诊断需由执业兽医结合镜检、病史与实验室结果确认。',
      '若图像是合成示意图或质量不足以判断，请直接说明。',
    ].join('\n')
  }, [result, analyzedMeta])

  const copyPrompt = async () => {
    const ok = await copyText(promptText)
    setCopied(ok)
    window.setTimeout(() => setCopied(false), 2400)
  }

  const useCandidateForRecord = async (candidate: Candidate) => {
    if (!result || !analyzedMeta) return
    setPendingPrefill({
      parasiteId: candidate.parasiteId,
      sampleType: SAMPLE_TYPE_META[analyzedMeta.sampleType].label,
      method: analyzedMeta.sampleType === 'fecal' ? '粪便漂浮 / 沉淀后镜检（图像初筛）' : '皮肤刮片 / 耳道拭子 / 体表检查（图像初筛）',
      notes: `图片初筛：${candidateName(candidate)}（${candidate.bandLabel}，形态匹配度 ${candidate.percent}%，非确诊）；图像质量 ${result.quality.score} 分。须由执业兽医镜检确认。`,
      fromIdentify: true,
    })
    navigate('/cases?new=1')
  }

  const quality = result?.quality
  const qualityRows = quality
    ? [
        { label: '分辨率', value: `${quality.width}×${quality.height}`, score: quality.resolutionScore },
        { label: '对焦清晰度', value: quality.sharpnessScore >= 0.6 ? '清晰' : quality.sharpnessScore >= 0.25 ? '一般' : '偏模糊', score: quality.sharpnessScore },
        { label: '曝光', value: quality.brightness < 0.34 ? '偏暗' : quality.brightness > 0.8 ? '偏亮' : '适中', score: quality.exposureScore },
        { label: '对比度', value: quality.contrastScore >= 0.55 ? '良好' : quality.contrastScore >= 0.22 ? '一般' : '偏低', score: quality.contrastScore },
      ]
    : []

  return (
    <div className="page identify-page">
      <header className="page-head">
        <div>
          <span className="eyebrow">IMAGE-ASSISTED MORPHOLOGY</span>
          <h1>先看轮廓，再下结论。</h1>
          <p>
            在浏览器本地完成图像质量评估、形态结构检测与候选虫种排序。结果用于安排镜下鉴别顺序，<strong>不是确诊</strong>；需要语义级复核时，可交给已安装的 DSH 识图插件。
          </p>
        </div>
        <div className="local-badge">
          <Lock size={16} aria-hidden />
          <span>图像仅在本地处理</span>
        </div>
      </header>

      <section className="identify-guide" aria-label="使用步骤">
        {[
          ['01', '选择样本来源', '粪便 / 皮肤耳道体表'],
          ['02', '上传或选择示教图', '拖拽、粘贴、拍照均可'],
          ['03', '运行本地初筛', '质量 + 轮廓 + 候选排序'],
          ['04', '镜下复核与记录', '测微尺、鉴别要点、带入记录'],
        ].map(([num, title, desc]) => (
          <div key={num} className="guide-step">
            <span>{num}</span>
            <div>
              <strong>{title}</strong>
              <small>{desc}</small>
            </div>
          </div>
        ))}
      </section>

      <div className="identify-layout">
        <div className="identify-left">
          <section className="content-card identify-setup">
            <div className="card-heading card-heading-slim">
              <span className="section-num">A</span>
              <div>
                <h2>样本与图像</h2>
                <p>先选对样本类型，再上传图像；不同样本的候选范围不同</p>
              </div>
            </div>

            <div className="field">
              <span className="field-label">样本类型</span>
              <div className="sample-type-grid">
                {(Object.keys(SAMPLE_TYPE_META) as SampleType[]).map((type) => {
                  const meta = SAMPLE_TYPE_META[type]
                  const Icon = SAMPLE_ICON[type]
                  return (
                    <button
                      key={type}
                      type="button"
                      className={`sample-type-btn ${sampleType === type ? 'sample-type-active' : ''}`}
                      aria-pressed={sampleType === type}
                      onClick={() => changeSampleType(type)}
                    >
                      <span className="sample-type-icon">
                        <Icon size={20} aria-hidden />
                      </span>
                      <span>
                        <strong>{meta.label}</strong>
                        <small>{type === 'fecal' ? '虫卵 / 卵囊 / 包囊' : '螨、蚤、蜱、虱等'}</small>
                      </span>
                      {sampleType === type && <Check size={17} aria-hidden />}
                    </button>
                  )
                })}
              </div>
              <p className="field-help">{SAMPLE_TYPE_META[sampleType].description}</p>
            </div>

            <div className="field">
              <span className="field-label">患宠宿主</span>
              <div className="segmented segmented-left" role="group" aria-label="选择患宠宿主">
                {HOST_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`segment ${host === option.value ? 'segment-active' : ''}`}
                    aria-pressed={host === option.value}
                    onClick={() => changeHost(option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <p className="field-help">宿主用于优先排列同一形态的犬/猫特异性虫种；不确定时选“未指定”。</p>
            </div>

            <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" onChange={onFileChange} aria-label="选择图片文件" />
            <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="sr-only" onChange={onFileChange} aria-label="拍摄图片" />

            <div
              className={`dropzone ${dragging ? 'dropzone-dragging' : ''} ${imageSrc ? 'dropzone-has-image' : ''}`}
              onDragOver={(event) => {
                event.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
            >
              {imageSrc ? (
                <>
                  <div className="preview-topbar">
                    <span className="preview-name">{imageKind === 'demo' ? '合成示教示意图 · 非真实临床样本' : imageName}</span>
                    <div className="preview-toolbar">
                      {result && overlayObjects.length > 0 && (
                        <button type="button" className="preview-tool" onClick={() => setShowBoxes((v) => !v)}>
                          {showBoxes ? '隐藏标注' : '显示标注'}
                        </button>
                      )}
                      <button type="button" className="preview-tool preview-tool-danger" onClick={clearImage} aria-label="移除图像">
                        <X size={14} aria-hidden /> 移除
                      </button>
                    </div>
                  </div>
                  <div className="preview-wrap">
                    <img src={imageSrc} alt="待初筛的样本图像预览" className="preview-img" data-testid="preview-img" />
                    {showBoxes && overlayObjects.length > 0 && !isAnalyzing && (
                      <div className="bbox-layer" aria-hidden="true">
                        {overlayObjects.map((obj: DetectionObject, index: number) => (
                          <div
                            key={`${index}-${obj.box.x}-${obj.box.y}`}
                            className={`bbox ${obj.isPrimary ? 'bbox-primary' : ''}`}
                            style={{ left: `${obj.box.x * 100}%`, top: `${obj.box.y * 100}%`, width: `${obj.box.w * 100}%`, height: `${obj.box.h * 100}%` }}
                          >
                            <span>{obj.isPrimary ? '目标结构' : `结构 ${index + 1}`}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {isAnalyzing && <div className="scan-overlay"><span className="scan-line" /></div>}
                  </div>
                </>
              ) : (
                <button type="button" className="dropzone-empty" onClick={() => fileInputRef.current?.click()}>
                  <span className="dropzone-icon">
                    <Upload size={26} aria-hidden />
                  </span>
                  <strong>拖入、粘贴或点击选择一张图像</strong>
                  <span>粪便镜检照片、耳道拭子或体表虫体照片均可；建议使用原始照片，避免滤镜与过度裁切</span>
                  <em>JPG / PNG / WebP · 最大 15 MB</em>
                </button>
              )}
            </div>

            <div className="upload-actions">
              <button type="button" className="btn btn-green" onClick={() => fileInputRef.current?.click()}>
                <ImagePlus size={17} aria-hidden /> 选择图片
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => cameraInputRef.current?.click()}>
                <Camera size={17} aria-hidden /> 拍照
              </button>
              <span className="upload-hint">也支持直接 Ctrl+V 粘贴截图</span>
            </div>

            {error && (
              <div className="form-alert" role="alert">
                <AlertTriangle size={17} aria-hidden /> {error}
              </div>
            )}

            <div className="analyze-row">
              <button type="button" className="btn btn-green btn-lg" onClick={() => void runAnalysis()} disabled={!imageSrc || isAnalyzing} data-testid="analyze-btn">
                {isAnalyzing ? <LoaderCircle size={19} className="spin" aria-hidden /> : <Sparkles size={19} aria-hidden />}
                {isAnalyzing ? '分析中…' : '开始本地初筛'}
              </button>
              {imageSrc && !isAnalyzing && (
                <button type="button" className="btn btn-ghost" onClick={clearImage}>
                  清空图像
                </button>
              )}
            </div>
            <p className="privacy-note">
              <Lock size={14} aria-hidden /> 图像在浏览器 Canvas 中本地分析，不会由本应用上传或保存；关闭页面即清除本次预览。
            </p>
          </section>

          <section className="content-card demo-card">
            <div className="card-heading card-heading-slim">
              <span className="section-num">B</span>
              <div>
                <h2>没有合适图像？先用合成示教图体验</h2>
                <p>以下均为脚本生成的合成示意图，用于演示形态初筛流程，不能作为临床镜检对照</p>
              </div>
            </div>
            <div className="demo-grid">
              {DEMO_SAMPLES.map((demo) => (
                <button
                  key={demo.id}
                  type="button"
                  className={`demo-card-btn ${demoId === demo.id ? 'demo-card-active' : ''}`}
                  onClick={() => selectDemo(demo)}
                  disabled={isAnalyzing && demoId === demo.id}
                >
                  <span className="demo-thumb">
                    <img src={assetUrl(demo.file)} alt={`合成示教图：${demo.label}`} loading="lazy" />
                    <span className="demo-ribbon">合成</span>
                  </span>
                  <span className="demo-info">
                    <strong>{demo.label}</strong>
                    <small>{demo.hint}</small>
                    <em>{demo.sampleType === 'fecal' ? '粪便样本' : '皮肤/体表'}</em>
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>

        <div className="identify-right">
          {!result && !isAnalyzing && (
            <section className="result-panel result-placeholder">
              <div className="result-placeholder-art">
                <ScanLine size={34} aria-hidden />
              </div>
              <h2>等待一张待初筛的图像</h2>
              <p>选择样本类型并上传图像（或点击左侧合成示教图），本地初筛会依次完成：</p>
              <ul className="result-steps">
                <li><span>1</span> 检查分辨率、对焦、曝光与对比度，提示重拍</li>
                <li><span>2</span> 检测与背景对比清晰的近圆形、椭圆或长形结构</li>
                <li><span>3</span> 按样本类型对照形态谱，给出最多 3 个候选虫种</li>
                <li><span>4</span> 生成复核提示词，可带到 DSH 识图插件做语义复核</li>
              </ul>
              <div className="result-placeholder-note">
                <Info size={16} aria-hidden />
                <span>匹配度是规则评分，不是感染概率，也不是诊断置信度。“建议优先对照”只表示该虫种的形态描述与检出特征更接近，仍需测微尺与镜下结构确认。</span>
              </div>
            </section>
          )}

          {isAnalyzing && (
            <section className="result-panel result-loading" aria-live="polite">
              <div className="loading-head">
                <LoaderCircle size={26} className="spin" aria-hidden />
                <div>
                  <strong>正在本地分析</strong>
                  <span>{stage}</span>
                </div>
              </div>
              <div className="skeleton-lines">
                <span /><span /><span />
              </div>
              <div className="skeleton-blocks">
                <span /><span /><span />
              </div>
              <p className="privacy-note">
                <Lock size={14} aria-hidden /> 处理过程完全在本机浏览器内完成
              </p>
            </section>
          )}

          {result && !isAnalyzing && quality && analyzedMeta && (
            <div
              className="result-stack"
              data-testid="analysis-result"
              data-result={JSON.stringify({
                candidates: result.candidates.map((c) => ({ id: c.parasiteId, percent: c.percent, band: c.band })),
                quality: result.quality.score,
                grade: result.quality.grade,
                objects: result.objects.length,
                primaryShape: result.primaryShape,
                primaryColor: result.primaryColor,
                primaryFeatures: result.objects[0]
                  ? {
                      areaRatio: result.objects[0].areaRatio,
                      aspect: result.objects[0].aspect,
                      elongation: result.objects[0].elongation,
                      circularity: result.objects[0].circularity,
                      extent: result.objects[0].extent,
                      size: result.objects[0].size,
                      color: result.objects[0].color,
                      shape: result.objects[0].shape,
                    }
                  : null,
                qualityParts: {
                  resolutionScore: result.quality.resolutionScore,
                  exposureScore: result.quality.exposureScore,
                  contrastScore: result.quality.contrastScore,
                  sharpnessScore: result.quality.sharpnessScore,
                  sharpnessRaw: result.quality.sharpnessRaw,
                  contrast: result.quality.contrast,
                  brightness: result.quality.brightness,
                },
              })}
            >
              <section className="result-panel">
                <div className="result-header">
                  <div>
                    <span className="eyebrow">LOCAL MORPHOLOGY TRIAGE</span>
                    <h2>形态学初筛结果</h2>
                    <p>
                      {SAMPLE_TYPE_META[analyzedMeta.sampleType].label} · {hostLabel(analyzedMeta.host)} · {analyzedMeta.kind === 'demo' ? '合成示教图' : '用户上传图像'}
                    </p>
                  </div>
                  <span className={`quality-grade grade-${quality.grade}`} data-testid="quality-score">
                    图像质量 {quality.grade} · {quality.score}
                  </span>
                </div>

                <div className="result-summary-grid">
                  <div className="quality-box">
                    <div className="quality-box-head">
                      <strong>图像质量评估</strong>
                      <span>满分 100</span>
                    </div>
                    <div className="quality-rows">
                      {qualityRows.map((row) => (
                        <div key={row.label} className="quality-row">
                          <span className="quality-row-label">{row.label}</span>
                          <div className="quality-bar">
                            <span style={{ width: `${Math.round(Math.min(1, Math.max(0.05, row.score)) * 100)}%` }} />
                          </div>
                          <span className="quality-row-value">{row.value}</span>
                        </div>
                      ))}
                    </div>
                    {quality.issues.length > 0 ? (
                      <ul className="quality-issues">
                        {quality.issues.map((issue) => (
                          <li key={issue}>
                            <AlertTriangle size={14} aria-hidden /> {issue}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="quality-ok">
                        <CheckCircle2 size={15} aria-hidden /> 图像质量可用于形态学初筛
                      </p>
                    )}
                  </div>

                  <div className="object-box">
                    <div className="quality-box-head">
                      <strong>检出结构</strong>
                      <span>规则分割</span>
                    </div>
                    {result.primaryShape ? (
                      <>
                        <div className="object-count">
                          <strong>{result.consistentCount}</strong>
                          <span>个形态相近的候选结构</span>
                        </div>
                        <div className="object-feature-list">
                          <span className="feature-chip">主要形状：{shapeLabel(result.primaryShape)}</span>
                          <span className="feature-chip">颜色：{result.primaryColor ? colorLabel(result.primaryColor) : '—'}</span>
                          <span className="feature-chip">总检出轮廓：{result.objects.length} 个</span>
                        </div>
                        <p className="object-note">“形态相近”指主要轮廓特征一致；其余检出轮廓可能是重叠、碎片或不同形态结构。轮廓、颜色与相对大小仅用于形态初筛，请以测微尺和真实镜下结构为准。</p>
                      </>
                    ) : (
                      <div className="object-empty">
                        <strong>未检出轮廓完整的目标结构</strong>
                        <p>可能原因：背景对比不足、焦距不准、目标太小，或图像中没有可分割的虫体/虫卵。请重新制片、对焦或改用更高倍率。</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="candidate-head">
                  <div>
                    <h3>建议优先对照的虫种</h3>
                    <p>按形态匹配度排序，最多 3 个；不代表患病概率</p>
                  </div>
                  <span className="candidate-note">
                    <Info size={14} aria-hidden /> 需镜检确认
                  </span>
                </div>

                {result.candidates.length > 0 ? (
                  <div className="candidate-list">
                    {result.candidates.map((candidate, index) => {
                      const parasite = getParasite(candidate.parasiteId)
                      if (!parasite) return null
                      return (
                        <article key={candidate.parasiteId} className={`candidate-card ${bandClass(candidate)}`}>
                          <div className="candidate-rank">
                            <span>{String(index + 1).padStart(2, '0')}</span>
                          </div>
                          <div className="candidate-body">
                            <div className="candidate-title-row">
                              <div className="candidate-name-wrap">
                                <ParasiteGlyph category={parasite.category} size={44} />
                                <div>
                                  <div className="candidate-name-line">
                                    <h4>{parasite.name}</h4>
                                    <span className={`band-pill band-${candidate.band}`} data-testid={`band-${candidate.parasiteId}`}>
                                      {candidate.bandLabel}
                                    </span>
                                  </div>
                                  <p className="candidate-latin">
                                    {parasite.latin} · {CATEGORY_META[parasite.category].label}
                                  </p>
                                </div>
                              </div>
                              <div className="candidate-score">
                                <strong data-testid={`percent-${candidate.parasiteId}`}>{candidate.percent}%</strong>
                                <span>形态匹配度</span>
                              </div>
                            </div>
                            <div className="match-bar" aria-hidden="true">
                              <span style={{ width: `${candidate.percent}%` }} />
                            </div>
                            <div className="candidate-tags">
                              {candidate.matched.map((tag) => (
                                <span key={tag} className="match-chip">
                                  <Check size={12} aria-hidden /> {tag}
                                </span>
                              ))}
                              <HostBadges hosts={parasite.hosts} compact />
                            </div>
                            <p className="candidate-caution">
                              <AlertTriangle size={15} aria-hidden /> {candidate.caution}
                            </p>
                            <div className="candidate-actions">
                              <Link to={`/atlas/${parasite.id}`} className="btn btn-green btn-sm">
                                <ArrowRight size={15} aria-hidden /> 查看鉴别与方案
                              </Link>
                              <button type="button" className="btn btn-green btn-sm btn-green-soft" onClick={() => void useCandidateForRecord(candidate)}>
                                <ClipboardPlus size={15} aria-hidden /> 带入检验记录
                              </button>
                            </div>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                ) : (
                  <div className="no-candidate-box">
                    <div className="no-candidate-icon">
                      <ScanLine size={24} aria-hidden />
                    </div>
                    <div>
                      <strong>本次未给出候选虫种</strong>
                      <p>
                        {result.objects.length === 0
                          ? '未检测到轮廓完整、与背景对比清晰的结构。请确认对焦、曝光与样本制备；细胞、原虫包囊/卵囊等微小结构可能需要更高倍率、染色或专项检测（如粪抗原、PCR）。'
                          : '图像质量评分或形态匹配证据不足，不足以排序候选。请改善图像质量后重试，或直接人工镜检。'}
                      </p>
                      <div className="candidate-actions">
                        <Link to="/atlas" className="btn btn-green btn-sm">
                          打开寄生虫图鉴 <ArrowRight size={15} aria-hidden />
                        </Link>
                      </div>
                    </div>
                  </div>
                )}

                <div className="result-notes">
                  {result.notes.map((note) => (
                    <p key={note}>
                      <Info size={15} aria-hidden /> {note}
                    </p>
                  ))}
                </div>
              </section>

              <section className="ai-review-card">
                <div className="ai-review-head">
                  <div className="ai-review-title">
                    <span className="ai-icon">
                      <Bot size={20} aria-hidden />
                    </span>
                    <div>
                      <h3>AI 语义复核 <span>可选</span></h3>
                      <p>把原图交给 DSH 识图插件，复核本地规则初筛没有“看懂”的细节</p>
                    </div>
                  </div>
                  <span className="ai-plugin-badge">dsh-vision-router</span>
                </div>
                <ol className="ai-steps">
                  <li>复制下方复核提示词。</li>
                  <li>在已安装 <code>dsh-vision-router</code> 的 DeepSeek Harness 会话中粘贴原图。</li>
                  <li>粘贴提示词并发送，让视觉工具按形态学证据逐项回答。</li>
                </ol>
                <details className="ai-prompt-details">
                  <summary>查看 / 收起复核提示词</summary>
                  <pre className="ai-prompt-text" data-testid="ai-prompt">
                    {promptText}
                  </pre>
                </details>
                <div className="ai-review-actions">
                  <button type="button" className="btn btn-green btn-sm" onClick={() => void copyPrompt()} data-testid="copy-prompt-btn">
                    {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
                    {copied ? '已复制提示词' : '复制复核提示词'}
                  </button>
                  <Link to="/about#vision" className="text-link">
                    了解识图插件接入方式 <ArrowRight size={14} aria-hidden />
                  </Link>
                </div>
                <p className="ai-review-note">
                  <ShieldAlert size={14} aria-hidden /> 本应用本身不会将图像发送给视觉模型。DSH 的识图插件按自身配置工作；本环境已安装 {`dsh-vision-router 3.8.1`}，其默认云端视觉链可能把图片发送给第三方，敏感病例请先在插件设置中启用本地视觉后端。
                </p>
              </section>
            </div>
          )}
        </div>
      </div>

      <p className="page-disclaimer">
        <AlertTriangle size={15} aria-hidden /> {ANALYSIS_METHOD_NOTE}
      </p>
    </div>
  )
}

function shapeLabel(shape: NonNullable<AnalysisResult['primaryShape']>): string {
  return { round: '近球形 / 近圆形', oval: '椭圆形', elongated: '长椭圆 / 雪茄形', long: '细长 / 条状', irregular: '不规则' }[shape]
}

function colorLabel(color: NonNullable<AnalysisResult['primaryColor']>): string {
  return { brown: '棕黄色', tan: '浅棕 / 黄褐色', pale: '浅色 / 近半透明', dark: '深褐色', other: '色泽不均' }[color]
}
