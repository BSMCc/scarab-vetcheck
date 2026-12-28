import { getParasite } from '../data/parasites'
import type { Host } from '../data/types'

export type SampleType = 'fecal' | 'skin'
export type ImageShape = 'round' | 'oval' | 'elongated' | 'long' | 'irregular'
export type ObjectColor = 'brown' | 'tan' | 'pale' | 'dark' | 'other'
export type ObjectSize = 'tiny' | 'small' | 'medium' | 'large'

export interface QualityReport {
  width: number
  height: number
  brightness: number
  contrast: number
  sharpnessRaw: number
  resolutionScore: number
  exposureScore: number
  contrastScore: number
  sharpnessScore: number
  score: number
  grade: 'A' | 'B' | 'C'
  issues: string[]
}

export interface DetectionObject {
  /** Normalised box relative to the analysis image; used for overlay only. */
  box: { x: number; y: number; w: number; h: number }
  areaRatio: number
  aspect: number
  /** Axis ratio derived from second central moments (robust to thin appendages). */
  elongation: number
  circularity: number
  extent: number
  shape: ImageShape
  color: ObjectColor
  size: ObjectSize
  rgb: [number, number, number]
  isPrimary: boolean
}

export interface Candidate {
  parasiteId: string
  score: number
  percent: number
  band: 'high' | 'medium' | 'low'
  bandLabel: string
  matched: string[]
  caution: string
  profileIds: string[]
}

export interface AnalysisResult {
  sampleType: SampleType
  host: Host | 'all'
  quality: QualityReport
  objects: DetectionObject[]
  candidates: Candidate[]
  consistentCount: number
  primaryShape: ImageShape | null
  primaryColor: ObjectColor | null
  notes: string[]
}

export const ANALYSIS_METHOD_NOTE =
  '本结果为基于图像质量、轮廓比例、相对大小与颜色的规则化形态学初筛，不是经临床影像验证的诊断模型，也不能替代测微尺测量与镜检鉴定。'

export const SAMPLE_TYPE_META: Record<SampleType, { label: string; short: string; description: string }> = {
  fecal: {
    label: '粪便镜检样本',
    short: '粪便',
    description: '漂浮/沉淀后镜检虫卵、卵囊或包囊，适合排查蛔虫、钩虫、鞭虫、球虫、贾第虫等。',
  },
  skin: {
    label: '皮肤 · 耳道 · 体表样本',
    short: '皮肤/体表',
    description: '耳道拭子、皮肤刮片/胶带或体表检查所见，适合排查耳痒螨、蠕形螨、疥螨、蚤、蜱等。',
  },
}

const SHAPE_LABEL: Record<ImageShape, string> = {
  round: '近球形/近圆形轮廓',
  oval: '椭圆形轮廓',
  elongated: '长椭圆形/雪茄形轮廓',
  long: '细长/条状轮廓',
  irregular: '轮廓不规则（可能受腿、附肢或杂质影响）',
}

const COLOR_LABEL: Record<ObjectColor, string> = {
  brown: '棕黄色',
  tan: '浅棕/黄褐色',
  pale: '浅色/近半透明',
  dark: '深褐色',
  other: '色泽不均',
}

const SIZE_LABEL: Record<ObjectSize, string> = {
  tiny: '相对视野体积很小',
  small: '相对视野体积较小',
  medium: '相对视野体积中等',
  large: '相对视野体积较大',
}

interface MorphProfile {
  ids: string[]
  sample: SampleType
  shapes: Partial<Record<ImageShape, number>>
  colors: Partial<Record<ObjectColor, number>>
  sizes: Partial<Record<ObjectSize, number>>
  caution: string
  bias?: number
  featureText?: Partial<Record<'shape' | 'color' | 'size', string>>
}

const PROFILES: MorphProfile[] = [
  // ------------------------------ faecal ---------------------------------- //
  {
    ids: ['toxocara-canis', 'toxocara-cati'],
    sample: 'fecal',
    shapes: { round: 1, oval: 0.55 },
    colors: { brown: 1, tan: 0.45, dark: 0.15 },
    sizes: { large: 1, medium: 0.7, small: 0.2 },
    caution: '优先与弓首蛔虫卵对照：需测微尺（75–90 / 65–75 μm）并确认壳面凹坑；狮弓蛔虫卵壳较光滑，需鉴别。',
    featureText: { shape: '近圆形、卵壳轮廓完整', color: '棕黄色厚壁', size: '相对视野体积较大' },
  },
  {
    ids: ['toxascaris-leonina'],
    sample: 'fecal',
    shapes: { round: 1, oval: 0.62 },
    colors: { brown: 0.75, tan: 0.8, pale: 0.4 },
    sizes: { large: 0.9, medium: 0.7, small: 0.2 },
    bias: -0.025,
    caution: '狮弓蛔虫卵壳较光滑、颜色较淡；与弓首蛔虫卵的凹坑壳需在高倍镜下区分。',
    featureText: { shape: '近圆/宽椭圆轮廓', color: '浅棕至棕黄色', size: '相对体积中等偏大' },
  },
  {
    ids: ['ancylostoma-caninum', 'ancylostoma-tubaeforme'],
    sample: 'fecal',
    shapes: { oval: 1, elongated: 0.35, round: 0.1, irregular: 0.2 },
    colors: { pale: 1, tan: 1, other: 0.45, brown: 0.1 },
    sizes: { medium: 1, small: 0.85, large: 0.55, tiny: 0.2 },
    caution: '钩虫卵薄壳、内含桑椹胚；需与等孢球虫卵囊（通常更小、内部为圆形卵囊体）及狭头钩虫卵鉴别。',
    featureText: { shape: '椭圆形薄壳轮廓', color: '浅色/近半透明', size: '相对视野体积中等' },
  },
  {
    ids: ['uncinaria-stenocephala'],
    sample: 'fecal',
    shapes: { oval: 1, elongated: 0.45, round: 0.1, irregular: 0.2 },
    colors: { pale: 1, tan: 1, other: 0.45, brown: 0.1 },
    sizes: { medium: 1, small: 0.85, large: 0.45, tiny: 0.2 },
    bias: -0.03,
    caution: '狭头钩虫卵偏细长，卵裂细胞较少（常 4–8 个）；与犬钩口线虫卵形态重叠，需结合大小与流行病学。',
    featureText: { shape: '较细长的椭圆形', color: '浅色/近半透明', size: '相对体积中等' },
  },
  {
    ids: ['trichuris-vulpis'],
    sample: 'fecal',
    shapes: { oval: 0.82, elongated: 1, long: 0.45, round: 0.1 },
    colors: { brown: 1, tan: 0.35, dark: 0.25 },
    sizes: { medium: 1, large: 0.85, small: 0.3 },
    bias: 0.015,
    caution: '需确认腰鼓形轮廓和两端透明栓塞；与毛细线虫卵（更小、壳较薄、表面细网纹）鉴别，并注意排卵间歇性。',
    featureText: { shape: '长椭圆/腰鼓形轮廓', color: '棕黄色', size: '相对视野体积中等' },
  },
  {
    ids: ['cystoisospora-canis', 'cystoisospora-felis'],
    sample: 'fecal',
    shapes: { oval: 1, round: 0.45, irregular: 0.2 },
    colors: { pale: 1, tan: 0.55, other: 0.4 },
    sizes: { small: 1, tiny: 0.65, medium: 0.45 },
    caution: '等孢球虫卵囊通常 20–40 μm、内含圆形卵囊体；需与贾第虫包囊（8–12 μm）及酵母菌/杂质按大小和内部结构鉴别。',
    featureText: { shape: '椭圆形卵囊样轮廓', color: '浅色/低折光', size: '相对视野体积较小' },
  },
  {
    ids: ['giardia-duodenalis'],
    sample: 'fecal',
    shapes: { oval: 1, round: 0.78, irregular: 0.2 },
    colors: { pale: 1, tan: 0.6, other: 0.35 },
    sizes: { tiny: 1, small: 0.75, medium: 0.2 },
    bias: 0.015,
    caution: '贾第虫包囊仅约 8–12 μm；若实测偏大（20–40 μm）更支持等孢球虫卵囊。确诊需粪抗原或 PCR。',
    featureText: { shape: '小椭圆形包囊样轮廓', color: '浅色/折光较低', size: '相对视野体积很小' },
  },
  {
    ids: ['taenia-pisiformis'],
    sample: 'fecal',
    shapes: { round: 1, oval: 0.62 },
    colors: { pale: 0.9, tan: 0.8, brown: 0.25 },
    sizes: { medium: 1, small: 0.75, large: 0.4, tiny: 0.3 },
    bias: -0.045,
    caution: '带绦虫型虫卵：约 30–40 μm，厚放射状胚膜；镜下不能区分带绦虫属与棘球绦虫，若犬粪中检出需按棘球绦虫风险防范并进一步鉴定。',
    featureText: { shape: '近圆形虫卵样轮廓', color: '浅色/无色', size: '相对体积中等偏小' },
  },
  {
    ids: ['cryptosporidium-spp'],
    sample: 'fecal',
    shapes: { round: 1, oval: 0.45 },
    colors: { pale: 0.85, other: 0.5, tan: 0.4 },
    sizes: { tiny: 1, small: 0.4, medium: 0.1 },
    bias: -0.055,
    caution: '隐孢子虫卵囊仅 4–6 μm，常规镜检难以辨认；需改良抗酸染色、粪抗原或 PCR 确认。',
    featureText: { shape: '微小近球形轮廓', color: '浅色', size: '相对视野体积很小' },
  },
  // ------------------------------- skin ----------------------------------- //
  {
    ids: ['otodectes-cynotis'],
    sample: 'skin',
    shapes: { oval: 1, round: 0.45, irregular: 0.35 },
    colors: { tan: 1, pale: 0.85, brown: 0.85 },
    sizes: { large: 1, medium: 1, small: 0.4 },
    bias: 0.01,
    caution: '耳痒螨成虫约 0.3–0.5 mm、椭圆形；需结合耳道采样部位，与耳垢/皮屑及其他螨类鉴别。',
    featureText: { shape: '椭圆形螨体样轮廓', color: '浅棕/淡黄褐色', size: '相对视野体积较大' },
  },
  {
    ids: ['demodex-spp'],
    sample: 'skin',
    shapes: { elongated: 1, long: 0.9, oval: 0.35, irregular: 0.3 },
    colors: { tan: 1, pale: 0.85, brown: 0.35 },
    sizes: { medium: 1, large: 0.9, small: 0.4 },
    caution: '蠕形螨成虫约 200–400 μm、雪茄形，4 对短足位于前部；需深部皮肤刮片/拔毛确认，注意与毛囊内其他结构区分。',
    featureText: { shape: '长椭圆/雪茄形轮廓', color: '浅棕至半透明', size: '相对视野体积中等偏大' },
  },
  {
    ids: ['ctenocephalides-felis'],
    sample: 'skin',
    shapes: { elongated: 1, long: 1, oval: 0.55, round: 0.2, irregular: 0.3 },
    colors: { dark: 1, brown: 0.85, tan: 0.2 },
    sizes: { large: 1, medium: 0.65 },
    bias: 0.025,
    caution: '蚤成虫约 1.5–3 mm、左右侧扁、红褐色、后足发达；体表采集时需与蜱（背腹扁平、8 足）及皮屑鉴别。',
    featureText: { shape: '长形、侧扁蚤样轮廓', color: '红褐/深褐色', size: '相对视野体积较大' },
  },
  {
    ids: ['rhipicephalus-sanguineus'],
    sample: 'skin',
    shapes: { oval: 1, round: 0.6, elongated: 0.35, irregular: 0.25 },
    colors: { dark: 1, brown: 0.8, tan: 0.2 },
    sizes: { large: 1, medium: 0.8, small: 0.15 },
    bias: -0.015,
    caution: '血红扇头蜱未饱血成蜱约 3–4 mm、红褐色、8 足；需镜检口器、假头基与缘垛等，与长角血蜱及其他蜱鉴别。',
    featureText: { shape: '卵圆形蜱样轮廓', color: '红褐/深褐色', size: '相对视野体积较大' },
  },
  {
    ids: ['haemaphysalis-longicornis'],
    sample: 'skin',
    shapes: { oval: 1, round: 0.6, elongated: 0.35, irregular: 0.25 },
    colors: { dark: 1, brown: 0.8, tan: 0.2 },
    sizes: { large: 1, medium: 0.8, small: 0.15 },
    bias: -0.03,
    caution: '长角血蜱口器较长、假头基近矩形；与血红扇头蜱等需专业镜检或分子鉴定，饱和血蜱形态不典型。',
    featureText: { shape: '卵圆形蜱样轮廓', color: '褐黄至红褐色', size: '相对视野体积较大' },
  },
  {
    ids: ['sarcoptes-scabiei'],
    sample: 'skin',
    shapes: { round: 1, oval: 0.85, irregular: 0.4 },
    colors: { pale: 0.9, tan: 0.8, brown: 0.25, other: 0.4 },
    sizes: { small: 1, medium: 0.8, tiny: 0.5, large: 0.3 },
    bias: -0.03,
    caution: '疥螨成虫约 0.2–0.4 mm、近圆形；需多处浅表刮片，与蠕形螨、耳痒螨及猫背肛螨鉴别。',
    featureText: { shape: '近圆形螨体样轮廓', color: '浅色/淡黄', size: '相对视野体积较小' },
  },
  {
    ids: ['notoedres-cati'],
    sample: 'skin',
    shapes: { round: 1, oval: 0.85, irregular: 0.4 },
    colors: { pale: 0.9, tan: 0.8, brown: 0.25, other: 0.4 },
    sizes: { small: 1, medium: 0.8, tiny: 0.5, large: 0.3 },
    bias: -0.04,
    caution: '猫背肛螨成虫近圆形、肛门位于背侧；需刮片镜检，与猫耳痒螨、猫蠕形螨区别。',
    featureText: { shape: '近圆形螨体样轮廓', color: '浅色/淡黄', size: '相对视野体积较小' },
  },
  {
    ids: ['cheyletiella-spp'],
    sample: 'skin',
    shapes: { oval: 1, round: 0.8, irregular: 0.3 },
    colors: { pale: 0.9, tan: 0.8, other: 0.4, brown: 0.2 },
    sizes: { medium: 1, small: 0.9, large: 0.45, tiny: 0.3 },
    bias: -0.06,
    caution: '姬螯螨成虫约 0.3–0.5 mm，口器具大型钩状触肢；需浅表刮片/胶带粘取，与皮屑及其他螨类鉴别。',
    featureText: { shape: '卵圆形螨体样轮廓', color: '浅色/淡黄褐色', size: '相对视野体积中等' },
  },
  {
    ids: ['trichodectes-canis'],
    sample: 'skin',
    shapes: { oval: 1, elongated: 0.55, round: 0.35, irregular: 0.3 },
    colors: { tan: 0.9, pale: 0.85, brown: 0.4 },
    sizes: { small: 1, medium: 0.9, large: 0.3, tiny: 0.25 },
    bias: -0.055,
    caution: '犬啮毛虱成虫约 1.5–2 mm、头宽于胸、具咀嚼式口器；需被毛直接检查并与蚤、吸虱鉴别。',
    featureText: { shape: '卵圆/扁平虱样轮廓', color: '浅黄褐/灰白', size: '相对视野体积较小' },
  },
]

function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value))
}

function classifyShape(elongation: number, extent: number): ImageShape {
  if (elongation <= 1.25 && extent >= 0.45) return 'round'
  if (elongation <= 2.05) return 'oval'
  if (elongation <= 3.6) return 'elongated'
  return 'long'
}

function classifyColor(r: number, g: number, b: number): ObjectColor {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const value = max / 255
  const saturation = max === 0 ? 0 : (max - min) / max
  if (value < 0.4 || (r < 105 && g < 95 && b < 90)) return 'dark'
  if (saturation >= 0.34 && r >= g - 4 && g >= b - 6 && r - b >= 42) return 'brown'
  if (saturation <= 0.21 && value >= 0.55) return 'pale'
  if (r >= g && g >= b && value >= 0.48) return 'tan'
  if (g >= r * 0.95 && value >= 0.5) return 'pale'
  return 'other'
}

function classifySize(areaRatio: number): ObjectSize {
  if (areaRatio < 0.0028) return 'tiny'
  if (areaRatio < 0.0062) return 'small'
  if (areaRatio < 0.0155) return 'medium'
  return 'large'
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('IMAGE_LOAD_FAILED'))
    img.src = src
  })
}

function otsuThreshold(values: Float32Array, maxValue: number): number {
  const bins = 256
  const hist = new Float64Array(bins)
  for (let i = 0; i < values.length; i++) {
    const bin = Math.min(bins - 1, Math.floor((values[i] / maxValue) * (bins - 1)))
    hist[bin] += 1
  }
  const total = values.length
  let sum = 0
  for (let i = 0; i < bins; i++) sum += i * hist[i]
  let sumB = 0
  let wB = 0
  let bestVariance = -1
  let bestBin = 0
  for (let i = 0; i < bins; i++) {
    wB += hist[i]
    if (wB === 0) continue
    const wF = total - wB
    if (wF === 0) break
    sumB += i * hist[i]
    const mB = sumB / wB
    const mF = (sum - sumB) / wF
    const between = wB * wF * (mB - mF) * (mB - mF)
    if (between > bestVariance) {
      bestVariance = between
      bestBin = i
    }
  }
  return ((bestBin + 0.5) / (bins - 1)) * maxValue
}

function buildQuality(gridW: number, gridH: number, lum: Float32Array, naturalW: number, naturalH: number): QualityReport {
  const n = lum.length
  let mean = 0
  for (let i = 0; i < n; i++) mean += lum[i]
  mean /= n
  let variance = 0
  let clipped = 0
  for (let i = 0; i < n; i++) {
    const diff = lum[i] - mean
    variance += diff * diff
    if (lum[i] < 8 || lum[i] > 247) clipped += 1
  }
  const std = Math.sqrt(variance / n)
  // Edge strength: 95th percentile of the gradient magnitude. Unlike Laplacian
  // variance, this reflects crisp object boundaries even on smooth fields.
  const W = gridW
  const H = gridH
  const GRAD_BIN = 4
  const GRAD_BINS = 512
  const gradHist = new Float64Array(GRAD_BINS)
  let gradCount = 0
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const idx = y * W + x
      const gx = (lum[idx + 1] - lum[idx - 1]) * 0.5
      const gy = (lum[idx + W] - lum[idx - W]) * 0.5
      const mag = Math.sqrt(gx * gx + gy * gy)
      gradHist[Math.min(GRAD_BINS - 1, Math.floor(mag / GRAD_BIN))] += 1
      gradCount += 1
    }
  }
  let gradP95 = 0
  let acc = 0
  for (let i = 0; i < GRAD_BINS; i++) {
    acc += gradHist[i]
    if (acc >= gradCount * 0.985) {
      gradP95 = (i + 0.5) * GRAD_BIN
      break
    }
  }
  const brightness = mean / 255
  const resolutionScore = clamp(Math.min(naturalW, naturalH) / 720)
  const exposureScore = clamp(1 - Math.abs(brightness - 0.52) / 0.52, 0.05, 1) * (1 - clamp(clipped * 4, 0, 0.4))
  const contrastScore = clamp((std - 6) / 28)
  const sharpnessScore = clamp((gradP95 - 10) / 40)
  const score = Math.round((0.15 * resolutionScore + 0.15 * exposureScore + 0.25 * contrastScore + 0.45 * sharpnessScore) * 100)
  const grade: QualityReport['grade'] = score >= 75 ? 'A' : score >= 45 ? 'B' : 'C'
  const issues: string[] = []
  if (Math.min(naturalW, naturalH) < 480) issues.push('分辨率偏低：建议使用原始照片或 ≥ 800 px 的图像。')
  if (sharpnessScore < 0.25) issues.push('图像偏模糊或细节不足：请重新对焦，避免数码放大截图。')
  if (brightness < 0.3) issues.push('画面偏暗：适当增加照明或曝光。')
  if (brightness > 0.82) issues.push('画面过亮：减少曝光，避免细节丢失。')
  if (contrastScore < 0.22) issues.push('背景与目标对比不足：检查染色、漂浮液或对焦平面。')
  if (clipped > n * 0.04) issues.push('高光/暗部溢出较多：调整照明与曝光后重拍。')
  return {
    width: naturalW,
    height: naturalH,
    brightness,
    contrast: std,
    sharpnessRaw: gradP95,
    resolutionScore,
    exposureScore,
    contrastScore,
    sharpnessScore,
    score,
    grade,
    issues,
  }
}

interface ComponentStats {
  label: number
  area: number
  minX: number
  maxX: number
  minY: number
  maxY: number
  perimeter: number
  sumR: number
  sumG: number
  sumB: number
  sumX: number
  sumY: number
  sumXX: number
  sumYY: number
  sumXY: number
}

function detectComponents(W: number, H: number, rgba: Uint8ClampedArray): DetectionObject[] {
  const n = W * H
  // --- local background, estimated with a large box mean via integral images ---
  // A global median misreads illumination gradients / vignetting as foreground
  // and merges nearby faint objects; a local mean isolates the structures.
  const stride = W + 1
  const boxChannel = (channel: number): Float32Array => {
    const integral = new Float64Array(stride * (H + 1))
    for (let y = 0; y < H; y++) {
      let rowSum = 0
      for (let x = 0; x < W; x++) {
        rowSum += rgba[(y * W + x) * 4 + channel]
        integral[(y + 1) * stride + (x + 1)] = integral[y * stride + (x + 1)] + rowSum
      }
    }
    const R = Math.max(48, Math.round(Math.max(W, H) * 0.22))
    const out = new Float32Array(n)
    for (let y = 0; y < H; y++) {
      const y0 = Math.max(0, y - R)
      const y1 = Math.min(H - 1, y + R)
      for (let x = 0; x < W; x++) {
        const x0 = Math.max(0, x - R)
        const x1 = Math.min(W - 1, x + R)
        const sum =
          integral[(y1 + 1) * stride + (x1 + 1)] -
          integral[y0 * stride + (x1 + 1)] -
          integral[(y1 + 1) * stride + x0] +
          integral[y0 * stride + x0]
        out[y * W + x] = sum / ((x1 - x0 + 1) * (y1 - y0 + 1))
      }
    }
    return out
  }
  const bgR = boxChannel(0)
  const bgG = boxChannel(1)
  const bgB = boxChannel(2)

  const dist = new Float32Array(n)
  let maxDist = 1
  const lum = new Float32Array(n)
  for (let p = 0, i = 0; p < n; p++, i += 4) {
    const r = rgba[i]
    const g = rgba[i + 1]
    const b = rgba[i + 2]
    lum[p] = 0.2126 * r + 0.7152 * g + 0.0722 * b
    const dr = r - bgR[p]
    const dg = g - bgG[p]
    const db = b - bgB[p]
    // Emphasise green contrast: staining and background differences often sit there.
    const d = Math.sqrt(2 * dr * dr + 4 * dg * dg + 3 * db * db)
    dist[p] = d
    if (d > maxDist) maxDist = d
  }
  // Keep the threshold moderate: a high Otsu cut can select only the darkest
  // core of a pale oocyst and lose the thin outer shell.
  const threshold = clamp(Math.min(otsuThreshold(dist, Math.min(420, maxDist)), 55), 14, 195)
  let mask = new Uint8Array(n)
  for (let p = 0; p < n; p++) mask[p] = dist[p] > threshold ? 1 : 0

  // --- fill holes: any non-mask pixel not reachable from the border is foreground ---
  const exterior = new Uint8Array(n)
  const queue = new Int32Array(n)
  let qh = 0
  let qt = 0
  const pushIfBackground = (p: number) => {
    if (!mask[p] && !exterior[p]) {
      exterior[p] = 1
      queue[qt++] = p
    }
  }
  for (let x = 0; x < W; x++) {
    pushIfBackground(x)
    pushIfBackground((H - 1) * W + x)
  }
  for (let y = 0; y < H; y++) {
    pushIfBackground(y * W)
    pushIfBackground(y * W + W - 1)
  }
  while (qh < qt) {
    const p = queue[qh++]
    const x = p % W
    const y = (p - x) / W
    if (x > 0) pushIfBackground(p - 1)
    if (x < W - 1) pushIfBackground(p + 1)
    if (y > 0) pushIfBackground(p - W)
    if (y < H - 1) pushIfBackground(p + W)
  }
  for (let p = 0; p < n; p++) {
    if (exterior[p]) mask[p] = 0
    else mask[p] = 1
  }

  // --- connected components (4-neighbour) ---
  const labels = new Int32Array(n)
  labels.fill(-1)
  const comps: ComponentStats[] = []
  const minArea = Math.max(36, n * 0.00045)
  const maxArea = n * 0.2
  for (let start = 0; start < n; start++) {
    if (!mask[start] || labels[start] !== -1) continue
    const label = comps.length
    let area = 0
    let minX = W
    let maxX = -1
    let minY = H
    let maxY = -1
    let perimeter = 0
    let sumR = 0
    let sumG = 0
    let sumB = 0
    let sumX = 0
    let sumY = 0
    let sumXX = 0
    let sumYY = 0
    let sumXY = 0
    qh = 0
    qt = 0
    queue[qt++] = start
    labels[start] = label
    while (qh < qt) {
      const p = queue[qh++]
      const x = p % W
      const y = (p - x) / W
      area += 1
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
      const i = p * 4
      sumR += rgba[i]
      sumG += rgba[i + 1]
      sumB += rgba[i + 2]
      sumX += x
      sumY += y
      sumXX += x * x
      sumYY += y * y
      sumXY += x * y
      let boundary = false
      if (x === 0 || !mask[p - 1]) boundary = true
      else if (labels[p - 1] === -1) {
        labels[p - 1] = label
        queue[qt++] = p - 1
      }
      if (x === W - 1 || !mask[p + 1]) boundary = true
      else if (labels[p + 1] === -1) {
        labels[p + 1] = label
        queue[qt++] = p + 1
      }
      if (y === 0 || !mask[p - W]) boundary = true
      else if (labels[p - W] === -1) {
        labels[p - W] = label
        queue[qt++] = p - W
      }
      if (y === H - 1 || !mask[p + W]) boundary = true
      else if (labels[p + W] === -1) {
        labels[p + W] = label
        queue[qt++] = p + W
      }
      if (boundary) perimeter += 1
    }
    comps.push({ label, area, minX, maxX, minY, maxY, perimeter, sumR, sumG, sumB, sumX, sumY, sumXX, sumYY, sumXY })
  }

  const candidates: ComponentStats[] = comps.filter((c) => {
    if (c.area < minArea || c.area > maxArea) return false
    const bw = c.maxX - c.minX + 1
    const bh = c.maxY - c.minY + 1
    if (bw > W * 0.72 || bh > H * 0.72) return false
    // reject long, 1-pixel fibres / border glare
    const extent = c.area / (bw * bh)
    if (extent < 0.16) return false
    return true
  })
  if (candidates.length === 0) return []
  candidates.sort((a, b) => b.area - a.area)
  const primary = candidates[0]
  const primaryRatio = primary.area / n
  const trimmed = candidates.filter((c) => c.area >= primary.area * 0.16).slice(0, 7)

  return trimmed.map((c, index) => {
    const bw = c.maxX - c.minX + 1
    const bh = c.maxY - c.minY + 1
    const aspect = Math.max(bw, bh) / Math.max(1, Math.min(bw, bh))
    const extent = c.area / (bw * bh)
    const circularity = clamp((4 * Math.PI * c.area) / Math.max(1, c.perimeter * c.perimeter), 0, 1.2)
    const meanX = c.sumX / c.area
    const meanY = c.sumY / c.area
    const varX = Math.max(0, c.sumXX / c.area - meanX * meanX)
    const varY = Math.max(0, c.sumYY / c.area - meanY * meanY)
    const covXY = c.sumXY / c.area - meanX * meanY
    const trace = varX + varY
    const disc = Math.sqrt(Math.max(0, trace * trace - 4 * (varX * varY - covXY * covXY)))
    const lambda1 = Math.max(1e-6, (trace + disc) / 2)
    const lambda2 = Math.max(1e-6, (trace - disc) / 2)
    const elongation = Math.sqrt(lambda1 / lambda2)
    const shape = classifyShape(elongation, extent)
    const rgb: [number, number, number] = [Math.round(c.sumR / c.area), Math.round(c.sumG / c.area), Math.round(c.sumB / c.area)]
    const areaRatio = c.area / n
    return {
      box: { x: c.minX / W, y: c.minY / H, w: bw / W, h: bh / H },
      areaRatio: index === 0 ? primaryRatio : areaRatio,
      aspect,
      elongation,
      circularity,
      extent,
      shape,
      color: classifyColor(rgb[0], rgb[1], rgb[2]),
      size: classifySize(areaRatio),
      rgb,
      isPrimary: index === 0,
    }
  })
}

function buildCandidates(primary: DetectionObject, sampleType: SampleType, host: Host | 'all'): Candidate[] {
  const scored: Candidate[] = []
  for (const profile of PROFILES) {
    if (profile.sample !== sampleType) continue
    for (const id of profile.ids) {
      const parasite = getParasite(id)
      if (!parasite) continue
      const shapeScore = profile.shapes[primary.shape] ?? 0
      const colorScore = profile.colors[primary.color] ?? 0
      const sizeScore = profile.sizes[primary.size] ?? 0
      let hostAdjust = 0
      if (host !== 'all') hostAdjust = parasite.hosts.includes(host) ? 0.035 : -0.04
      const raw = 0.27 + 0.37 * shapeScore + 0.17 * colorScore + 0.11 * sizeScore + hostAdjust + (profile.bias ?? 0)
      if (raw < 0.6) continue
      const matched: string[] = []
      if (shapeScore >= 0.8) matched.push(profile.featureText?.shape ?? SHAPE_LABEL[primary.shape])
      if (colorScore >= 0.8) matched.push(profile.featureText?.color ?? COLOR_LABEL[primary.color])
      if (sizeScore >= 0.8) matched.push(profile.featureText?.size ?? SIZE_LABEL[primary.size])
      if (matched.length === 0) {
        matched.push(SHAPE_LABEL[primary.shape])
        if (colorScore > 0.4) matched.push(COLOR_LABEL[primary.color])
      }
      scored.push({
        parasiteId: id,
        score: raw,
        percent: Math.min(95, Math.max(35, Math.round(raw * 100))),
        band: raw >= 0.84 ? 'high' : raw >= 0.7 ? 'medium' : 'low',
        bandLabel: raw >= 0.84 ? '优先对照' : raw >= 0.7 ? '建议对照' : '弱提示',
        matched,
        caution: profile.caution,
        profileIds: profile.ids,
      })
    }
  }
  scored.sort((a, b) => b.score - a.score || (getParasite(a.parasiteId)?.priority ?? 9) - (getParasite(b.parasiteId)?.priority ?? 9))
  // If the host is known, keep host-compatible species first; only fall back when none fit.
  const hostCompatible = host === 'all' ? scored : scored.filter((c) => getParasite(c.parasiteId)?.hosts.includes(host))
  const pool = hostCompatible.length > 0 ? hostCompatible : scored
  return pool.slice(0, 3)
}

export async function analyzeImage(src: string, sampleType: SampleType, host: Host | 'all'): Promise<AnalysisResult> {
  const img = await loadImage(src)
  const naturalW = img.naturalWidth || img.width
  const naturalH = img.naturalHeight || img.height
  if (!naturalW || !naturalH) throw new Error('IMAGE_EMPTY')
  const scale = Math.min(1, 520 / Math.max(naturalW, naturalH))
  const W = Math.max(64, Math.round(naturalW * scale))
  const H = Math.max(64, Math.round(naturalH * scale))
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('CANVAS_UNAVAILABLE')
  ctx.drawImage(img, 0, 0, W, H)
  const imageData = ctx.getImageData(0, 0, W, H).data
  const lum = new Float32Array(W * H)
  for (let p = 0, i = 0; p < lum.length; p++, i += 4) {
    lum[p] = 0.2126 * imageData[i] + 0.7152 * imageData[i + 1] + 0.0722 * imageData[i + 2]
  }
  const quality = buildQuality(W, H, lum, naturalW, naturalH)
  // Quality metrics are computed on the analysis grid; expose the original size separately.
  const objects = detectComponents(W, H, imageData)
  const primary = objects[0]
  const candidates = primary && quality.score >= 35 ? buildCandidates(primary, sampleType, host) : []
  const sameKind = primary
    ? objects.filter(
        (o) =>
          o.areaRatio >= primary.areaRatio * 0.3 &&
          o.areaRatio <= primary.areaRatio * 1.7 &&
          o.shape === primary.shape,
      ).length
    : 0
  const notes: string[] = []
  if (!primary) notes.push('未检测到与背景对比清晰、轮廓完整的目标结构。请检查对焦、照明与样本制备，或改用更高倍率。')
  else if (quality.score < 35) notes.push('图像质量评分过低，本次不给出候选虫种；请按提示改善图像质量后重新分析。')
  if (primary && candidateUncertain(primary)) notes.push('目标形状介于椭圆/长形之间，自动分类可能受附肢、重叠或杂质影响，请以镜检为准。')
  notes.push(ANALYSIS_METHOD_NOTE)
  return {
    sampleType,
    host,
    quality,
    objects,
    candidates,
    consistentCount: candidates.length ? Math.max(1, sameKind) : 0,
    primaryShape: primary?.shape ?? null,
    primaryColor: primary?.color ?? null,
    notes,
  }
}

function candidateUncertain(primary: DetectionObject): boolean {
  const edge = Math.abs(primary.elongation - (primary.shape === 'oval' ? 2.05 : primary.shape === 'round' ? 1.25 : 3.6)) < 0.12
  return edge || primary.shape === 'irregular'
}
