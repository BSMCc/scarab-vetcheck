import type { SourceKey } from './types'

export interface SourceRef {
  key: SourceKey
  label: string
  detail: string
  url: string
  tag: string
}

export const SOURCES: Record<SourceKey, SourceRef> = {
  esccap: {
    key: 'esccap',
    label: 'ESCCAP 寄生虫控制指南',
    detail: '欧洲伴侣动物寄生虫科学委员会：蠕虫、原虫与外寄生虫控制指南（MG1–MG6）。本应用的驱虫方案与复检间隔主要参照该指南。',
    url: 'https://www.esccap.org/guidelines/',
    tag: '国际指南',
  },
  capc: {
    key: 'capc',
    label: 'CAPC 寄生虫病指南',
    detail: 'Companion Animal Parasite Council：犬猫内外寄生虫的流行、诊断、治疗与预防建议。',
    url: 'https://capcvet.org/guidelines/',
    tag: '国际指南',
  },
  merck: {
    key: 'merck',
    label: 'Merck Veterinary Manual（默沙东兽医手册）',
    detail: '寄生虫病章节：病原形态、生活史、诊断与治疗综述。',
    url: 'https://www.merckvetmanual.com/',
    tag: '权威参考书',
  },
  ahs: {
    key: 'ahs',
    label: 'American Heartworm Society · 2024 犬心丝虫指南',
    detail: '犬心丝虫诊断、预防与成人杀虫治疗（多西环素 + 大环内酯类 + 三剂美拉索明）的现行建议。',
    url: 'https://www.heartwormsociety.org/',
    tag: '专项指南',
  },
  woah: {
    key: 'woah',
    label: 'WOAH 陆生动物诊断试验与疫苗手册 · 棘球蚴病',
    detail: '世界动物卫生组织：细粒棘球绦虫与多房棘球绦虫的实验室诊断、公共卫生与犬猫管理。',
    url: 'https://www.woah.org/',
    tag: '国际标准',
  },
  fecava: {
    key: 'fecava',
    label: 'FECAVA 犬巴贝斯虫病诊疗建议',
    detail: '欧洲伴侣动物兽医协会联合会：大巴贝斯虫与小巴贝斯虫的治疗选择、剂量及支持治疗。',
    url: 'https://www.fecava.org/wp-content/uploads/2019/10/CVBD_Babesiosis_20193-web.pdf',
    tag: '专项建议',
  },
  plumb: {
    key: 'plumb',
    label: "Plumb's Veterinary Drug Handbook",
    detail: '兽医药物手册：剂量、禁忌、不良反应与药物相互作用。具体产品浓度、批准适应症以当地说明书为准。',
    url: 'https://www.plumbs.com/',
    tag: '药物手册',
  },
  textbook: {
    key: 'textbook',
    label: '《兽医寄生虫学》（汪明 主编，中国农业出版社）',
    detail: '国内兽医寄生虫学规划教材：我国常见寄生虫的形态、生活史、流行病学与防控。',
    url: '',
    tag: '国内教材',
  },
  who: {
    key: 'who',
    label: 'WHO · 食源性吸虫病与棘球蚴病技术报告',
    detail: '世界卫生组织：华支睾吸虫、并殖吸虫等人兽共患吸虫病的防治技术建议。',
    url: 'https://www.who.int/',
    tag: '公共卫生',
  },
}

/** Order used on the “关于” page. */
export const SOURCE_ORDER: SourceKey[] = ['esccap', 'capc', 'merck', 'ahs', 'woah', 'fecava', 'plumb', 'who', 'textbook']

export const DATA_VERSION = '2026.12 · 第 1 版'
export const DISCLAIMER_SHORT = '本工具为兽医检验与处方辅助参考，不构成诊断或处方依据；最终诊断与用药由执业兽医结合病例、说明书及最新指南决定。'
