# 质量验收报告

**验收对象**：圣甲虫宠检 · 宠物寄生虫检验辅助 v1.0.0（数据版本 2026.12 第 1 版）  
**验收日期**：2026-12-28（Asia/Shanghai）  
**验收环境**：Windows · Microsoft Edge（Playwright Core 1.66.1 驱动）· Node 24.22.3 · pnpm 11.28.5 · Vite 8.4.6 · React 19.3.1 · TypeScript 7.1.2 · DSH 0.4.0-rc.1

## 1. 构建与静态检查

| 项目 | 结果 |
|---|---|
| `tsc -b --pretty false` | 0 errors |
| `vite build` | 成功；JS 554.62 kB（gzip 180.97 kB）；CSS 94.75 kB（gzip 17.64 kB） |
| PWA Service Worker | `dist/sw.js`、`dist/workbox-9c191d2f.js` 生成；precache **26 条目 / 1541.63 KiB** |
| 预缓存内容 | HTML、JS、CSS、图标与 8 张 WebP 示教图 |
| 知识库静态校验 `scripts/validate_data.py` | 34 条、唯一 id 34、无缺失字段、相似引用有效、来源 key 有效、33 个药物选项全部使用 |

> 构建输出中的 chunk > 500 kB 提示仅影响体积建议；已在 vite 配置中把告警阈值设为 700 kB，未影响构建与运行。未进行原生 APK / IPA / EXE 打包，原因见 README「已知限制」。

## 2. 生产构建浏览器验收（`APP_URL=http://127.0.0.1:4173`）

### 2.1 端到端主流程 `scripts/e2e.mjs` — **51 / 51 通过**

覆盖：

- 工作台标题、统计 34 种、首页搜索「腹泻」跳转图鉴并返回相关结果
- 图鉴：默认 34 种且按分类顺序（线虫居首）；搜索「人兽共患」返回 23 种；拉丁名 `Toxocara` 检索；空结果与重置；宿主「猫」+ 分类「绦虫」组合筛选（4 种）；症状线索「皮肤瘙痒」
- 详情：犬钩口线虫标题、一线/支持治疗展示；按体重换算弹窗 10 kg × 50 mg/kg = **500 mg**，100 mg/片 → 约 **5 片/粒/次**；弹窗可关闭
- 用药：12.5 kg 犬/芬苯达唑 → **625 mg**；美拉索明 2.5 mg/kg → **31.3 mg**；切换猫/罗尼达唑 4 kg → **120 mg**；猫方案不出现犬用美拉索明；猫/克林霉素 4 kg → **40–50 mg**
- 记录：从详情带入虫种；新建「豆豆」记录并保存；刷新后仍在（localStorage）；报告单包含病例、虫种、按体重换算的 **500 mg/次**；Chromium 生成 1 页 PDF（文件大小 > 20,000 字节）；编辑记录生效；记录可删除
- 图片初筛 → 记录：8 个示教样本按钮；点击厚壳圆卵 → 首位候选 `toxocara-canis`、质量 B、不少于 4 个检出结构；截图；复制复核提示词反馈「已复制」；点击「带入检验记录」后表单预填犬弓首蛔虫、粪便样本、图片初筛备注；改宠物名/物种/体重保存成功
- 关于：`dsh-vision-router` 与 3.8.1、9 项资料来源；404 页面；无 console / page error

### 2.2 示教样本初筛 `scripts/identify-test.mjs` — **8 / 8 首位命中**

| 示教样本（合成图） | 质量等级 | 首要候选（形态匹配度） | 备注 |
|---|---|---|---|
| 厚壳圆卵 | B · 58 | 犬弓首蛔虫 95%（优先对照） | 第 2 位狮弓蛔虫 88% |
| 薄壳椭圆卵 | B · 65 | 犬钩口线虫 95%（优先对照） | 第 2 位狭头钩虫 93% |
| 腰鼓形卵 | B · 48 | 犬鞭虫 90%（优先对照） | — |
| 小型椭圆卵囊 | B · 62 | 犬等孢球虫 95%（优先对照） | — |
| 微小椭圆包囊 | B · 55 | 十二指肠贾第虫 95%（优先对照） | 猫宿主 |
| 椭圆螨体 | B · 53 | 耳痒螨 95%（优先对照） | — |
| 雪茄形螨体 | A · 77 | 蠕形螨（犬/猫）94%（优先对照） | — |
| 深褐色虫体 | B · 61 | 猫栉首蚤 95%（优先对照） | — |

说明：这是对合成示教图的流程验证，不代表真实临床图像的诊断准确率；应用内对匹配度、规则算法与非诊断性质均有明确说明。

### 2.3 生产 PWA 离线 `scripts/offline-test.mjs` — **13 / 13 通过**

- Manifest 可读取；name 含「圣甲虫宠检」；3 个以上图标（含 maskable）；`display: standalone`；`theme_color: #0a1f3c`
- Service Worker 激活，scope 为 `http://127.0.0.1:4173/`
- 预缓存中含 8 张 `/samples/demo-*.webp`，以及脚本与样式
- `context.setOffline(true)` 后：刷新仍渲染工作台；进入识图页；加载示教图并完成初筛（厚壳圆卵 → B / `toxocara-canis`）；打开犬恶丝虫详情；剂量换算（10 kg → 500 mg）；猫/罗尼达唑（4 kg → 120 mg）；图鉴检索「心丝虫」；全程无 console error

### 2.4 手机视口 QA `scripts/mobile-qa.mjs` — 通过

- 设备：390 × 844 CSS px，DPR 2，触摸与移动端 UA 模拟
- 页面：工作台、图鉴（含搜索后）、详情、识图、识图结果、用药、病例表单（底部抽屉）、记录、关于
- 每个状态：`document.documentElement.scrollWidth === clientWidth === 390`（无横向溢出）；底部五项导航 `display:flex`，侧边栏 `display:none`；无 console error
- 剂量弹窗输入 12 kg 多西环素（10 mg/kg）→ **120 mg**
- 布局改进：≤ 1120 px 时识图页 DOM 顺序调整为「样本与图像 → 结果 → 合成示教图」，点击示教图并完成分析后自动滚动到结果；底部导航「识图」为绿底白字胶囊

### 2.5 打印 / PDF

- 使用 `scripts/print-preview.mjs` 在 print media 下渲染记录单截图（900px 宽）：页眉品牌 + 辅助记录标识、8 项病例与样本信息、虫种表、诊疗参考（含按 10 kg 换算列：多西环素约 100 mg/次、美拉索明约 25 mg/次）、预防/复检/公共卫生、签名区和两段免责声明均清晰可见，未被应用界面遮挡
- e2e 在真实流程中用 Chromium `page.pdf` 导出报告 PDF（测试运行时写入本地 `artifacts/screens/report.pdf`）：**1 页**，可提取到记录内容与 500 mg 换算结果
- 打印样式细节：`@page A4`、只显示报告单、隐藏应用外壳与弹窗按钮，表格行与区块避免分页截断

## 3. 视觉验收

- **颜色**：深蓝（侧栏、Hero、结果卡、提示卡）与白/浅蓝灰背景为主；主要操作按钮统一绿底白字；绿色 `#0c7c46` 对白色文字对比度 **5.27:1**（AA）；在深蓝底上按钮轮廓对比度约 3.1:1
- **品牌更名**：应用、Manifest、favicon、PWA / Apple 图标、侧栏、移动端品牌栏、报告抬头与导出文件均已更名为「圣甲虫宠检 / SCARAB VETCHECK」，并替换为新的圣甲虫 Logo；更名后完整回归 e2e 51/51、离线 13/13、示教识别 8/8 通过
- **桌面 1440 px**：侧栏 + 居中内容（最大 1360 px）；工作台、图鉴、详情、识图、用药、记录、关于、404 均有截图
- **手机 390 px**：底部导航固定，主内容有底部安全留白；弹窗为底部抽屉；无真实控件遮挡或横向溢出
- **识图插件 `dsh-vision-router` 的第二次视觉抽查**给出了 4 条可用性建议，已全部落实（见 [PLUGIN-VISION.md](PLUGIN-VISION.md) 第 4 节）
- 精选截图保存在 `docs/assets/`（工作台、识图结果、手机端工作台、手机端识图插件说明、打印样式）；完整测试输出（全部截图、PDF、JSON）在本地 `artifacts/screens/` 生成，该目录不纳入 Git

## 4. 数据与方法边界（须随交付一并阅读）

1. **规则算法**：图片初筛不是训练后的临床模型；未在真实临床影像数据集上验证准确率；仅在 8 张合成示教图上验证了流程与预期排序。真实照片存在染色、重叠、杂质、放大倍数差异等不确定性，应用内已反复提示需镜检/测微尺/专项检测确认。
2. **知识库证据等级**：一般寄生虫内容参考 ESCCAP、CAPC、Merck Veterinary Manual 等公开指南；犬心丝虫采用 AHS 2024；部分条目为超说明书/经验方案（如罗尼达唑、猫弓首蛔虫/部分猫用芬苯达唑、日本血吸虫、曼氏迭宫绦虫等），已在条目中标注需核对当地说明书或专科评估。
3. **剂量核对**：结构化换算只对 set 有 mg/kg 的方案生效；换算结果不替代处方审核。临床使用前请由院内执业兽医/药师复核当地产品说明书、物种批准、体重、肝肾功能、妊娠/哺乳、合并用药与禁忌。
4. **识图插件**：`dsh-vision-router` 是第三方 DSH 插件；默认云端视觉链可能将图片/提示词上传至第三方端点，敏感病例须先在插件设置中切换本地视觉后端或停用云端复核。应用本地初筛不上传图片。
5. **数据存储**：记录在本机 localStorage；清理站点数据、隐私窗口或更换设备会丢失，不提供多用户与云同步。

## 5. 复现方式

```powershell
# 1) 安装依赖并构建
pnpm install
pnpm build

# 2) 启动生产预览（另开一个终端保持运行）
pnpm preview

# 3) 运行验收（默认访问 4173 / 5173 的规则见 README）
$env:APP_URL='http://127.0.0.1:4173'
node scripts/e2e.mjs
node scripts/identify-test.mjs
node scripts/offline-test.mjs
node scripts/print-preview.mjs

# 手机视口 QA
$env:APP_URL='http://127.0.0.1:4173'
node scripts/mobile-qa.mjs

# 知识库静态校验（需要 Python + Pillow/numpy）
python scripts/validate_data.py

# 重新生成示教图（可选；品牌图标由 SVG 渲染）
python scripts/generate_assets.py
node scripts/render_icons.mjs
```

> 脚本中的 Edge 可执行文件路径为 `C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`；请按实际环境修改。
