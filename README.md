# 圣甲虫宠检 · 宠物寄生虫检验辅助

面向宠物医院检验科与临床医生的双端（手机 + 电脑）PWA：**深蓝 + 白**为主调，主要操作按钮统一为**绿底白字**，把「查虫种 → 排鉴别 → 核剂量 → 留记录」放进一个可离线使用的应用里。

<img src="public/logo.png" width="132" alt="圣甲虫宠检 Logo" />

**品牌：圣甲虫宠检 · SCARAB VETCHECK**。标识以圣甲虫为主体：甲壳双翼与胸前绿十字代表医疗与守护，头顶太阳圆盘取意圣甲虫所象征的更新与生命力，外圈绿色圆环像培养皿，也像一道守护环；深蓝盾形底板延续应用的深蓝白主色。

标识源文件：[public/logo.svg](public/logo.svg)（圆角底板）、[public/logo-mark.svg](public/logo-mark.svg)（透明底标记）、[public/logo-maskable.svg](public/logo-maskable.svg)（全出血底）、[public/logo.png](public/logo.png)（1024 px 预览）。修改 SVG 后运行 `pnpm brand:icons` 可重新生成 favicon、PWA 图标与 Apple Touch 图标。

- **手机端**：浏览器访问，或安装到 Android / iPhone 主屏幕（独立窗口、离线可用）
- **电脑端**：浏览器访问，或安装为 Windows / macOS 桌面应用（Edge / Chrome 的 PWA 安装）
- **数据本地优先**：无账号、无埋点、无云端同步；记录只存在当前浏览器

![工作台（电脑）](docs/assets/desktop-dashboard.png)
![图片辅助识别结果（电脑）](docs/assets/desktop-identify-result.png)
![工作台（手机）](docs/assets/mobile-dashboard.png)

## 功能一览

| 模块 | 已实现内容 |
|---|---|
| 检验工作台 | 大搜索框、症状快捷检索、统计概览、4 个常用入口、常见寄生虫速查、检验路径、最近查看、今日速记 |
| 寄生虫图鉴 | **34 种**国内常见犬猫寄生虫；支持中文名、别名、拉丁名、英文名、症状、寄生部位、药物名检索；宿主、5 大形态分类、人兽共患筛选；9 个临床线索一键检索；空状态与筛选重置 |
| 虫种详情 | 病原概览、形态识别要点与判读陷阱、诊断路径、一线 / 替代方案、体重换算入口、支持治疗、用药安全与禁忌、预防复检、公共卫生提示、参考资料、相似虫种鉴别 |
| 图片辅助识别 | **浏览器本地**图像质量评估（分辨率、对焦清晰度、曝光、对比度）、结构检测框、轮廓/颜色/相对大小特征的候选虫种排序（最多 3 个）、匹配依据与鉴别提示、8 张合成示教图、拖拽/粘贴/拍照/上传、自动带入检验记录 |
| 识图插件复核 | 已安装 **dsh-vision-router 3.8.1**（DSH 插件市场）；应用内提供复核提示词与操作步骤，可把原图交给插件的 `vision_describe` 等工具做语义复核 |
| 体重剂量换算 | 犬 / 猫切换；mg/kg → 每次给药总量；支持范围剂量与上限；可选填产品规格估算片/粒数；按物种过滤方案；超说明书/指南推荐/说明书内标记；数据来自知识库中结构化方案 |
| 检验记录 | 新建、编辑、删除、状态筛选（待复核 / 已确认 / 已排除）、搜索、保存到 localStorage、导出 JSON、打印记录单 / 导出 PDF；报告内含虫种表、一线用药、按体重换算列、预防复检、签名栏与免责声明 |
| 关于与帮助 | 已安装识图插件说明与验证记录、使用流程、安装到手机/电脑的步骤、隐私说明、9 项资料来源、剂量与算法边界 |

### 内容规模

- **34 个虫种条目**：线虫 9、绦虫 5、吸虫 2、原虫 9、节肢动物 9
- **23 个**人兽共患虫种（均附人兽共患说明与公共卫生提示）
- **33 个**结构化药物/方案选项，全部被条目引用；其中带明确 mg/kg 的基础方案进入换算器；复方制剂只按说明书文字提示，不自动换算

## 快速开始

### 环境

- Node.js ≥ 20（本项目使用 Node 24 与 pnpm 验证）
- 浏览器：Microsoft Edge / Chrome / Safari（PWA 安装与离线缓存需现代浏览器）

本机已安装随环境提供的 Node 与 pnpm，可直接运行（详见 `启动预览.cmd` / `启动开发版.cmd`）：

```powershell
# 在项目目录（本 README 所在目录）执行
pnpm install
pnpm dev        # http://127.0.0.1:5173
pnpm build      # 生成 dist/（含 Service Worker 与离线缓存）
pnpm preview    # http://127.0.0.1:4173
```

本机也可以直接双击 **`启动预览.cmd`**：它会用已构建的 `dist/` 启动 `http://127.0.0.1:4173` 并打开默认浏览器。`启动开发版.cmd` 则启动 5173 开发服务。

> 当前交付环境已运行生产预览：**http://127.0.0.1:4173**。预览服务使用 `dist/` 构建产物；重新修改源码后请先 `pnpm build`。

### 安装到手机 / 电脑

- **Android**：Chrome 打开应用 → 右上角菜单 →「安装应用 / 添加到主屏幕」
- **iPhone / iPad**：Safari 打开 → 分享 →「添加到主屏幕」（离线缓存能力取决于系统版本与浏览器）
- **Windows / macOS**：Edge 或 Chrome 打开 → 地址栏安装图标或菜单 →「安装圣甲虫宠检」

PWA 安装与 Service Worker 离线缓存需要安全上下文。电脑的 `http://127.0.0.1:4173` 可以直接安装；**手机通过局域网 HTTP 访问可正常使用，但完整安装/离线能力建议把 `dist/` 部署到院内 HTTPS 地址**（如 Nginx + TLS、内部静态站点）。局域网体验可运行：

```powershell
pnpm preview:lan   # 监听 0.0.0.0:4173，手机访问 http://<电脑IP>:4173
```

## 识图插件的安装与验证

应用开发期间，通过 DSH 的插件市场（dshmarket，catalog 版本 `2026.1228.42286`，vision 分类共 302 个插件）检索并比较了视觉类插件，最终安装：

| 项目 | 内容 |
|---|---|
| 插件 | **dsh-vision-router**（npm 包名 `dsh-vision-router`） |
| 版本 | **3.8.1**（当前 profile 的安装版本） |
| 市场热度（目录快照） | 1,339 stars · 103,958 downloads |
| 兼容性 | `engines.dsh` 覆盖正在运行的 `0.4.0-rc.1`；Node ≥ 24.9 |
| 选择原因 | 内置免 Key 视觉链，开箱即可看图；同时提供 `vision_describe`、`vision_ocr`、`vision_crop` 等一套视觉工具（本会话可见 15 个 `vision_*` 工具），支持在 DSH 会话中直接粘贴图片；无需额外 CLI 或 API Key |
| 安装方式 | 通过 `plugin_manager` 的 `install_bundle` 安装到当前 DSH profile；安装后本会话工具列表已出现 `vision_*` 工具，profile 的 `package.json` 中记录 `dsh-vision-router: ^3.8.1` |

**验证使用**：使用 `vision_describe` 对合成弓首蛔虫卵示教图进行结构化识别，返回了形状、壳壁、内部结构、候选类别、需鉴别的相似虫卵与不确定性说明（结果为「弓首蛔虫/弓蛔虫型厚壳圆卵」，并明确不能据此确诊、排除了钩虫卵/鞭虫卵/球虫卵囊）。此外还用它抽查了本应用手机端/桌面端界面截图的视觉与可用性，得到 4 条可用性建议并已据此优化。完整记录、数据流向与使用步骤见 [识图插件记录](docs/PLUGIN-VISION.md)。

> ⚠️ 应用中的「图片辅助识别」是浏览器本地规则算法，**不直接调用** DSH 插件；插件作为 DSH 会话中的可选语义复核工具配合使用。DSH 插件的数据流向由插件自身管理，默认云端视觉链可能上传图片，敏感病例请先在插件设置中启用本地视觉或不要使用云端复核。

## 双端与离线

- 同一套响应式界面：≥ 1025 px 使用深蓝侧边栏，< 1025 px 使用顶部品牌栏 + 底部五项导航（当前项为绿底白字胶囊）
- PWA：`manifest.webmanifest`、192/512/maskable 图标、Apple Touch 图标、Service Worker
- 离线预缓存：HTML、JS、CSS、图标与 **8 张 WebP 示教图**（共 26 个预缓存条目，约 1.5 MB）
- 离线验证：断网刷新后仍可打开工作台、图鉴、详情、图片初筛（含示教图加载与分析）、剂量换算与图鉴检索；详见下方测试结果

## 图片辅助识别：怎么工作、边界在哪里

实现位于 [`src/lib/imageAnalysis.ts`](src/lib/imageAnalysis.ts)：

1. **质量评估**：分辨率、基于梯度 p98.5 的边缘清晰度、亮度/曝光、亮度标准差对比度；给出 A/B/C 质量等级与重拍建议
2. **背景校正**：用大尺度局部均值（积分图）估计背景，减少光照渐变、暗角对低对比度卵囊的影响
3. **结构检测**：颜色距离 → Otsu 自适应阈值 → 孔洞填充 → 连通域；过滤面积过小/过大、贴近全图的噪声，计算面积比、外接框长宽比、由二阶中心矩得到的**伸长率**（比外接框更不易被细附肢干扰）、圆度、充满度与平均颜色
4. **形态谱匹配**：按样本类型（粪便 / 皮肤·耳道·体表）与选定宿主，对照内置形态谱进行加权评分；已知宿主时优先显示该宿主的虫种
5. **结果呈现**：图像质量、检出结构、候选虫种的匹配依据、鉴别提示与「需镜检确认」；所有匹配度均注明**不是患病概率或诊断置信度**
6. **示教验证**：`scripts/generate_assets.py` 生成 8 张合成示意图（合成标注清楚，绝非真实临床照片）；对应测试中 8 个样本的首位候选均与示教意图一致

**局限（应用内亦有说明）**：

- 仅覆盖粪便镜检与外寄生虫/体表图像，不包含血液涂片、组织病理等
- 规则评分不是经临床影像验证的诊断模型；真实临床照片中的碎片、重叠、染色差异均会影响结果
- 没有绝对尺度（测微尺），相对大小受放大倍数/视野影响
- 最终诊断必须依赖镜检形态、测量、粪抗原/PCR 或分子鉴定

## 剂量与内容来源

知识库内容参考 ESCCAP 指南、CAPC 指南、Merck Veterinary Manual、American Heartworm Society 2024 犬心丝虫指南、WOAH 棘球蚴病资料、FECAVA 犬巴贝斯虫病建议、Plumb's Veterinary Drug Handbook、WHO 与国内《兽医寄生虫学》教材等，来源列表在应用「关于与帮助」页可点击访问。

- 心丝虫：AHS 2024 三剂美拉索明（第 60 / 90 / 91 天）与先完成 28 天多西环素、间隔约 30 天的时序；明确标注「仅用大环内酯类慢杀成虫」不推荐
- 所有结构化 mg/kg 方案均有物种限制；「指南推荐 / 说明书内 / 超说明书经验方案」在详情页与剂量结果中均有标记
- 复方制剂（如非班太尔/噻嘧啶/吡喹酮、米尔贝肟/吡喹酮）只给说明书级文字提示，**不进入自动换算器**
- 日本血吸虫、曼氏迭宫绦虫、猫利什曼病等犬猫证据有限的条目均注明需专科评估
- **本应用是检验与处方辅助参考，不构成诊断或处方依据；最终诊断与用药由执业兽医结合病例、最新说明书与指南决定**

## 目录结构

```
.
├─ public/
│  ├─ icons/                   PWA 图标（由 SVG 渲染生成）
│  ├─ logo*.svg / logo.png     圣甲虫品牌标识源文件与预览
│  ├─ samples/                 8 张 WebP 合成示教图（由脚本生成）
│  └─ favicon.svg
├─ src/
│  ├─ data/                    知识库：types / drugs / sources / 分类分组与合并
│  ├─ lib/                     搜索、图像初筛、剂量计算、localStorage、示教样本
│  ├─ components/              品牌、弹窗、虫种卡片、剂量换算组件
│  ├─ pages/                   工作台、图鉴、详情、识图、用药、记录、关于、404
│  ├─ App.tsx / main.tsx
│  └─ styles.css               设计系统、响应式与打印样式
├─ scripts/
│  ├─ generate_assets.py       8 张 WebP 示教图生成（Pillow + numpy）
│  ├─ render_icons.mjs         从 SVG 渲染 favicon / PWA / Apple 图标
│  ├─ validate_data.py         知识库静态完整性校验
│  ├─ market/                  插件市场目录检索、条目详情与 npm README 快照工具
│  ├─ e2e.mjs                  51 项主流程验收
│  ├─ identify-test.mjs        8 个示教样本逐一识别验证
│  ├─ offline-test.mjs         生产 PWA 离线验证（13 项）
│  ├─ mobile-qa.mjs            390×844 手机视口布局与截图
│  ├─ print-preview.mjs        打印样式截图与 PDF 渲染
│  └─ smoke.mjs                全页面桌面冒烟
├─ docs/
│  ├─ PLUGIN-VISION.md         识图插件安装、验证记录与数据流向
│  ├─ QA-REPORT.md             验收结果与复现方式
│  ├─ assets/                  精选界面截图（README / 报告引用）
│  └─ plugin-notes/            候选插件市场元数据与 npm README 快照
├─ artifacts/screens/          本地验收截图、PDF 与 JSON 输出（生成物，不纳入 Git）
├─ dist/                       构建产物（PWA 可直接部署）
├─ 启动预览.cmd / 启动开发版.cmd
├─ vite.config.ts / tsconfig*.json / package.json
└─ README.md
```

## 测试与验收结果

以下均在本机 Edge（Playwright Core 驱动）上实际执行：

| 测试 | 命令 | 结果 |
|---|---|---|
| TypeScript 类型检查 | `pnpm typecheck` | 通过（0 errors） |
| 生产构建 + PWA 生成 | `pnpm build` | 通过；预缓存 26 条目；生成 `sw.js` |
| 桌面端主流程验收 | `$env:APP_URL='http://127.0.0.1:4173'; pnpm test:e2e` | **51 / 51 通过**：检索、筛选、详情、剂量弹窗、剂量换算、新建/编辑/持久化记录、报告、PDF、图片初筛→带入记录、关于、404、无 console error |
| 示教样本识别 | `pnpm test:identify` | **8 / 8 首位命中**；质量等级 7 张 B、1 张 A |
| 生产 PWA 离线 | `$env:APP_URL='http://127.0.0.1:4173'; pnpm test:offline` | **13 / 13 通过**：Manifest、Service Worker、8 张示教图预缓存、离线刷新、离线识图/剂量/检索 |
| 手机视口（390×844，DPR 2） | `pnpm test:mobile` | 7 个页面 + 结果状态均无横向溢出（390/390）；底部导航正常；无 console error |
| 知识库完整性 | `python scripts/validate_data.py` | 34 条、无重复 id、无缺失字段、相似引用与来源引用有效、33 个药物选项全部被引用 |
| 打印 / PDF | `pnpm test:print` 与 e2e | 打印样式单页渲染正常；e2e 导出 PDF 为 1 页且包含记录与换算内容 |

> 测试脚本默认使用 Windows 上的 Microsoft Edge 路径；如在其他环境运行，请修改各 `scripts/*.mjs` 中的 `executablePath`。运行 `e2e` 前需先启动 `pnpm dev`（5173）或 `pnpm preview`（4173）。`test:identify` / `test:mobile` 默认访问 5173；对生产预览运行时请设置 `APP_URL=http://127.0.0.1:4173`。

更完整的验收记录见 [质量验收报告](docs/QA-REPORT.md)。

## 已知限制与下一步

- **不是原生 APK / IPA / EXE 安装包**：当前以可安装 PWA 覆盖手机与电脑双端。如需应用商店分发，可在现有工程外再套 Capacitor（Android / iOS）或 Electron / Tauri（桌面）并沿用 `dist/`；因本机未安装 JDK / Android SDK，本次未构建 APK。
- 检验记录只保存在当前浏览器 localStorage，无导入/合并/多设备同步；清理站点数据前请用「导出 JSON」备份
- 图片初筛目前是规则化形态学辅助，不是临床验证过的 AI 模型；仅覆盖粪便镜检和皮肤/耳道/体表样本
- 识图插件复核需要在 DSH 会话内手动粘贴原图与提示词；应用浏览器端不会自动调用 DSH，也不会把图片发给插件
- 知识库与剂量需持续随指南、国内说明书与耐药/流行病学变化更新；正式用于临床前建议由院内药学/寄生虫病专家审核并完成版本签核

## 许可与致谢

- 本项目代码为本次交付定制；第三方开源依赖遵循各自许可（React、Vite、Lucide、Workbox、vite-plugin-pwa、Playwright Core 等）
- 品牌标识「圣甲虫宠检」由本次交付设计：圣甲虫 + 太阳圆盘 + 医疗十字，源文件位于 `public/logo*.svg`
- 识图插件 `dsh-vision-router` 由 ysr666 维护（见 [GitHub](https://github.com/ysr666/dsh-vision-router) 与 [npm](https://www.npmjs.com/package/dsh-vision-router)），其许可与数据流向以插件自身文档为准
- 合成示教图由 `scripts/generate_assets.py` 生成，仅用于演示，不是真实临床影像
