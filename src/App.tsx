import { useEffect, useState } from 'react'
import { NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import {
  BookOpen,
  Calculator,
  CircleHelp,
  ClipboardList,
  CloudOff,
  LayoutDashboard,
  ScanLine,
  Search,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react'
import { Logo } from './components/Brand'
import { PARASITES } from './data/parasites'
import { DATA_VERSION } from './data/sources'
import About from './pages/About'
import Atlas from './pages/Atlas'
import Cases from './pages/Cases'
import Dashboard from './pages/Dashboard'
import Identify from './pages/Identify'
import NotFound from './pages/NotFound'
import ParasiteDetail from './pages/ParasiteDetail'
import Treatment from './pages/Treatment'

const NAV = [
  { to: '/', label: '检验工作台', short: '工作台', icon: LayoutDashboard, end: true },
  { to: '/atlas', label: '寄生虫图鉴', short: '图鉴', icon: BookOpen, end: false },
  { to: '/identify', label: '图片辅助识别', short: '识图', icon: ScanLine, end: false },
  { to: '/treatment', label: '用药与剂量', short: '用药', icon: Calculator, end: false },
  { to: '/cases', label: '检验记录', short: '记录', icon: ClipboardList, end: false },
]

const PAGE_TITLES: Record<string, { title: string; sub: string }> = {
  '/': { title: '检验工作台', sub: '检索、初筛、用药核对与记录，一站式完成' },
  '/atlas': { title: '寄生虫图鉴', sub: '按宿主、分类与临床线索查找虫种' },
  '/identify': { title: '图片辅助识别', sub: '本地图像质量评估与形态学初筛' },
  '/treatment': { title: '用药与剂量', sub: '基于体重的 mg/kg 换算与处置要点' },
  '/cases': { title: '检验记录', sub: '保存检验辅助记录并可打印报告' },
  '/about': { title: '关于与帮助', sub: '数据来源、识图插件、隐私与免责声明' },
}

function pageMeta(pathname: string) {
  if (pathname.startsWith('/atlas/')) return { title: '虫种详情', sub: '形态识别、诊断路径与治疗方案' }
  return PAGE_TITLES[pathname] ?? { title: '圣甲虫宠检', sub: '宠物寄生虫检验辅助' }
}

export default function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const [online, setOnline] = useState<boolean>(() => (typeof navigator === 'undefined' ? true : navigator.onLine))
  const meta = pageMeta(location.pathname)

  useEffect(() => {
    const onOnline = () => setOnline(true)
    const onOffline = () => setOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [location.pathname])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        navigate('/atlas?focus=search')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [navigate])

  return (
    <div className="app-shell">
      <button type="button" className="skip-link" onClick={() => document.getElementById('main-content')?.focus()}>
        跳到主要内容
      </button>

      <aside className="sidebar" aria-label="主导航">
        <NavLink to="/" className="brand" aria-label="圣甲虫宠检 首页">
          <Logo size={42} />
          <span className="brand-text">
            <strong>圣甲虫宠检</strong>
            <small> SCARAB VETCHECK</small>
          </span>
        </NavLink>

        <div className="sidebar-label">临床工作台</div>
        <nav className="sidebar-nav" aria-label="页面导航">
          {NAV.map((item) => {
            const Icon = item.icon
            return (
              <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `side-link ${isActive ? 'side-link-active' : ''}`}>
                <Icon size={19} aria-hidden />
                <span>{item.label}</span>
                {item.to === '/atlas' && <em>{PARASITES.length}</em>}
              </NavLink>
            )
          })}
        </nav>

        <div className="sidebar-spacer" />

        <div className="sidebar-tip">
          <div className="sidebar-tip-head">
            <Stethoscope size={17} aria-hidden />
            <span>处方前 · 三查一称</span>
          </div>
          <p>称实际体重 · 查物种 · 查说明书 · 查合并用药。</p>
          <NavLink to="/treatment" className="sidebar-tip-link">
            打开剂量核对 <span aria-hidden>→</span>
          </NavLink>
        </div>

        <div className="sidebar-foot">
          <div className="sidebar-status">
            <ShieldCheck size={15} aria-hidden />
            <span>{online ? '离线可用 · 本地运算' : '当前离线 · 本地运算'}</span>
          </div>
          <p>数据版本 {DATA_VERSION}</p>
          <p>仅供执业兽医与检验人员参考</p>
        </div>
      </aside>

      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-title">
            <div className="mobile-brand">
              <Logo size={34} tile />
              <strong>圣甲虫宠检</strong>
            </div>
            <div className="topbar-heading">
              <strong>{meta.title}</strong>
              <span>{meta.sub}</span>
            </div>
          </div>
          <div className="topbar-actions">
            <button type="button" className="topbar-search" onClick={() => navigate('/atlas?focus=search')} aria-label="打开寄生虫搜索">
              <Search size={16} aria-hidden />
              <span>搜索虫种、症状或药物</span>
              <kbd>Ctrl K</kbd>
            </button>
            <span className={`status-pill ${online ? '' : 'status-offline'}`} title={online ? '所有检索、剂量换算与图像初筛均在本地浏览器完成' : '当前无网络，已缓存功能仍可使用'}>
              {online ? <ShieldCheck size={14} aria-hidden /> : <CloudOff size={14} aria-hidden />}
              {online ? '离线可用' : '离线中'}
            </span>
            <NavLink to="/about" className="icon-btn topbar-help" aria-label="关于与帮助">
              <CircleHelp size={20} aria-hidden />
            </NavLink>
          </div>
        </header>

        <main id="main-content" className="content" tabIndex={-1}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/atlas" element={<Atlas />} />
            <Route path="/atlas/:id" element={<ParasiteDetail />} />
            <Route path="/identify" element={<Identify />} />
            <Route path="/treatment" element={<Treatment />} />
            <Route path="/cases" element={<Cases />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <footer className="app-footer">
          <span>圣甲虫宠检 · 宠物寄生虫检验辅助</span>
          <span className="app-footer-dot">·</span>
          <span>内容仅供执业兽医参考，不替代临床诊断与处方审核</span>
        </footer>
      </div>

      <nav className="bottom-nav" aria-label="移动端主导航">
        {NAV.map((item) => {
          const Icon = item.icon
          return (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `bottom-link ${isActive ? 'bottom-link-active' : ''}`}>
              <Icon size={20} aria-hidden />
              <span>{item.short}</span>
            </NavLink>
          )
        })}
      </nav>

    </div>
  )
}
